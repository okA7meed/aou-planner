"use client";

import { useState, useEffect, useCallback } from "react";
import { Course, Difficulty, Status, AouLetterGrade } from "@/types/course";
import { defaultCourses } from "@/lib/courseData";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { useLanguage } from "@/lib/language-provider";
import {
  numericToLetterGrade,
  numericToGpaPoints,
  letterToGpaPoints,
  letterToNumericRange,
  validateNumericGrade,
} from "@/lib/aouGpaEngine";

interface EditCourseDialogProps {
  course: Course | null;
  open: boolean;
  mode?: "edit" | "create" | "replace";
  existingCourses?: Course[];
  onOpenChange: (open: boolean) => void;
  onSave?: (code: string, updates: Partial<Course>) => void;
  onCreate?: (course: Course) => void;
  onReplace?: (oldCode: string, replacement: Course) => void;
}

const difficultyOptions = [
  { value: "Easy", label: "common.difficulty.easy" },
  { value: "Normal", label: "common.difficulty.normal" },
  { value: "Medium", label: "common.difficulty.medium" },
  { value: "Hard", label: "common.difficulty.hard" },
  { value: "Very Hard", label: "common.difficulty.very.hard" },
];

const statusOptions = [
  { value: "Completed", label: "edit.dialog.status.completed" },
  { value: "Registered", label: "edit.dialog.status.registered" },
  { value: "Not Started", label: "edit.dialog.status.not.started" },
  { value: "Failed", label: "edit.dialog.status.failed" },
  { value: "Dropped", label: "edit.dialog.status.dropped" },
  { value: "Withdrawn", label: "edit.dialog.status.withdrawn" },
];

const aouLetterGradeOptions = [
  { value: "A", label: "A (90-100) - 4.00" },
  { value: "B+", label: "B+ (82-89) - 3.50" },
  { value: "B", label: "B (74-81) - 3.00" },
  { value: "C+", label: "C+ (66-73) - 2.50" },
  { value: "C", label: "C (58-65) - 2.00" },
  { value: "D", label: "D (50-57) - 1.50" },
  { value: "Fail", label: "Fail (Below 50) - 0.00" },
];

function getDefaultFormData() {
  const now = new Date();
  const currentYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  const currentSemester = now.getMonth() >= 8 || now.getMonth() <= 1 ? 1 : now.getMonth() >= 2 && now.getMonth() <= 5 ? 2 : 3;

  return {
    code: "",
    name: "",
    hours: 3,
    difficulty: "Easy" as Difficulty,
    status: "Not Started" as Status,
    prerequisites: [] as string[],
    year: currentYear,
    semester: currentSemester,
  };
}

export function EditCourseDialog({
  course,
  open,
  mode = "edit",
  existingCourses = [],
  onOpenChange,
  onSave,
  onCreate,
  onReplace,
}: EditCourseDialogProps) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<Partial<Course>>(getDefaultFormData());
  const [prerequisitesInput, setPrerequisitesInput] = useState("");
  const [numericGrade, setNumericGrade] = useState<string>("");
  const [selectedLetterGrade, setSelectedLetterGrade] = useState<string>("");
  const [gradeError, setGradeError] = useState<string | null>(null);

  const translatedDifficultyOptions = difficultyOptions.map((opt) => ({ ...opt, label: t(opt.label) }));
  const translatedStatusOptions = statusOptions.map((opt) => ({ ...opt, label: t(opt.label) }));

  useEffect(() => {
    if (!open) return;

    if (mode === "create") {
      setFormData(getDefaultFormData());
      setPrerequisitesInput("");
      setNumericGrade("");
      setSelectedLetterGrade("");
      setGradeError(null);
      return;
    }

    if (course) {
      setFormData({
        code: course.code,
        name: course.name,
        hours: course.hours,
        difficulty: course.difficulty,
        status: course.status,
        prerequisites: course.prerequisites,
        year: course.year,
        semester: course.semester,
        aouNumericGrade: course.aouNumericGrade,
        aouLetterGrade: course.aouLetterGrade,
        gpaValue: course.gpaValue,
        retakeCount: course.retakeCount,
        isRetakeAttempt: course.isRetakeAttempt,
      });
      setPrerequisitesInput(course.prerequisites.join(", "));

      if (course.aouNumericGrade !== undefined) {
        setNumericGrade(String(course.aouNumericGrade));
        setSelectedLetterGrade(course.aouLetterGrade || numericToLetterGrade(course.aouNumericGrade));
      } else if (course.aouLetterGrade) {
        setSelectedLetterGrade(course.aouLetterGrade);
        setNumericGrade("");
      } else {
        setNumericGrade("");
        setSelectedLetterGrade("");
      }
      setGradeError(null);
    }
  }, [course, mode, open]);

  const handleNumericGradeChange = useCallback((value: string) => {
    setNumericGrade(value);

    if (value === "" || value === "-") {
      setSelectedLetterGrade("");
      setGradeError(null);
      return;
    }

    const num = parseFloat(value);
    const error = validateNumericGrade(num);

    if (error) {
      setGradeError(error);
      return;
    }

    setGradeError(null);
    const letter = numericToLetterGrade(num);
    const gpaPoints = numericToGpaPoints(num);
    setSelectedLetterGrade(letter);

    setFormData((prev) => ({
      ...prev,
      aouNumericGrade: num,
      aouLetterGrade: letter as AouLetterGrade,
      gpaValue: gpaPoints,
    }));
  }, []);

  const handleLetterGradeChange = useCallback((letter: string) => {
    setSelectedLetterGrade(letter);

    if (!letter) {
      setNumericGrade("");
      setGradeError(null);
      setFormData((prev) => ({
        ...prev,
        aouNumericGrade: undefined,
        aouLetterGrade: undefined,
        gpaValue: undefined,
      }));
      return;
    }

    const gpaPoints = letterToGpaPoints(letter as AouLetterGrade);
    const range = letterToNumericRange(letter as AouLetterGrade);
    const midNumeric = Math.round((range.min + range.max) / 2);
    setNumericGrade(String(midNumeric));
    setGradeError(null);

    setFormData((prev) => ({
      ...prev,
      aouNumericGrade: midNumeric,
      aouLetterGrade: letter as AouLetterGrade,
      gpaValue: gpaPoints,
    }));
  }, []);

  const handleStatusChange = useCallback((status: string) => {
    setFormData((prev) => {
      const updates = { ...prev, status: status as Status };

      if (status === "Completed" && !prev.aouNumericGrade && !prev.aouLetterGrade) {
        updates.aouNumericGrade = 50;
        updates.aouLetterGrade = "D" as AouLetterGrade;
        updates.gpaValue = 1.5;
        setNumericGrade("50");
        setSelectedLetterGrade("D");
      }

      if (status === "Failed") {
        updates.aouNumericGrade = 40;
        updates.aouLetterGrade = "Fail" as AouLetterGrade;
        updates.gpaValue = 0;
        updates.retakeCount = (prev.retakeCount || 0) + 1;
        updates.isRetakeAttempt = true;
        setNumericGrade("40");
        setSelectedLetterGrade("Fail");
      }

      return updates;
    });
  }, []);

  const handleRestoreDefaults = () => {
    if (!course) return;
    const defaultCourse = defaultCourses.find((item) => item.code === course.code);
    if (!defaultCourse) return;

    setFormData({
      code: defaultCourse.code,
      name: defaultCourse.name,
      hours: defaultCourse.hours,
      difficulty: defaultCourse.difficulty,
      status: defaultCourse.status,
      prerequisites: defaultCourse.prerequisites,
      year: defaultCourse.year,
      semester: defaultCourse.semester,
      aouNumericGrade: defaultCourse.aouNumericGrade,
      aouLetterGrade: defaultCourse.aouLetterGrade,
      gpaValue: defaultCourse.gpaValue,
      retakeCount: defaultCourse.retakeCount,
      isRetakeAttempt: defaultCourse.isRetakeAttempt,
    });
    setPrerequisitesInput(defaultCourse.prerequisites.join(", "));

    if (defaultCourse.aouNumericGrade !== undefined) {
      setNumericGrade(String(defaultCourse.aouNumericGrade));
      setSelectedLetterGrade(defaultCourse.aouLetterGrade || numericToLetterGrade(defaultCourse.aouNumericGrade));
    } else if (defaultCourse.aouLetterGrade) {
      setSelectedLetterGrade(defaultCourse.aouLetterGrade);
      setNumericGrade("");
    } else {
      setNumericGrade("");
      setSelectedLetterGrade("");
    }
    setGradeError(null);
  };

  const handleSave = () => {
    if (gradeError) {
      toast.error(t("edit.dialog.error.grade"));
      return;
    }

    const prerequisites = prerequisitesInput
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    const normalizedCode = (formData.code || "").trim().toUpperCase();
    const rawHours = Number(formData.hours) || 0;
    const finalHours = rawHours > 0 ? rawHours : 3;

    if (!normalizedCode && (mode === "create" || mode === "replace")) {
      toast.error("Course code is required");
      return;
    }

    if (!formData.name?.trim()) {
      toast.error("Course name is required");
      return;
    }

    if (!finalHours || finalHours < 1) {
      toast.error("Credit hours must be at least 1");
      return;
    }

    const duplicateCode = existingCourses.some(
      (item) => item.code.toLowerCase() === normalizedCode.toLowerCase() && (!course || item.code !== course.code)
    );

    if ((mode === "create" || mode === "replace") && duplicateCode) {
      toast.error(`${normalizedCode} already exists`);
      return;
    }

    if (mode === "create") {
      if (!onCreate) return;
      const newCourse: Course = {
        code: normalizedCode,
        name: formData.name.trim(),
        hours: finalHours,
        difficulty: (formData.difficulty || "Easy") as Difficulty,
        status: (formData.status || "Not Started") as Status,
        prerequisites,
        year: Number(formData.year || 1),
        semester: Number(formData.semester || 1),
        aouNumericGrade: formData.aouNumericGrade,
        aouLetterGrade: formData.aouLetterGrade,
        gpaValue: formData.gpaValue,
        retakeCount: formData.retakeCount,
        isRetakeAttempt: formData.isRetakeAttempt,
      };
      onCreate(newCourse);
      toast.success(`${normalizedCode} added successfully`);
    } else if (mode === "replace") {
      if (!course || !onReplace) return;
      const replacement: Course = {
        code: normalizedCode,
        name: formData.name.trim(),
        hours: finalHours,
        difficulty: (formData.difficulty || "Easy") as Difficulty,
        status: (formData.status || "Not Started") as Status,
        prerequisites,
        year: Number(formData.year || course.year),
        semester: Number(formData.semester || course.semester),
        aouNumericGrade: formData.aouNumericGrade,
        aouLetterGrade: formData.aouLetterGrade,
        gpaValue: formData.gpaValue,
        retakeCount: formData.retakeCount,
        isRetakeAttempt: formData.isRetakeAttempt,
      };
      onReplace(course.code, replacement);
      toast.success(`${course.code} replaced with ${normalizedCode}`);
    } else {
      if (!course || !onSave) return;
      const updates: Partial<Course> = {
        ...formData,
        prerequisites,
        hours: finalHours,
      };
      onSave(course.code, updates);
      if (updates.aouLetterGrade === "Fail") {
        toast.error(`${course.code} marked as Failed`);
      } else if (updates.status === "Completed" && updates.aouLetterGrade) {
        toast.success(`${course.code} completed with ${updates.aouLetterGrade}`);
      } else {
        toast.success(`${course.code} updated successfully`);
      }
    }

    onOpenChange(false);
  };

  const isFailed = formData.aouLetterGrade === "Fail" || formData.status === "Failed";
  const isRetake = formData.retakeCount && formData.retakeCount > 0;
  const isDefaultCourse = !!course && !!defaultCourses.find((item) => item.code === course.code);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Add Course" : mode === "replace" ? "Replace Course" : "Edit Course"}
            {course && mode !== "create" ? `: ${course.code}` : ""}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            label="Course Code"
            value={formData.code || ""}
            disabled={mode === "edit"}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
          />

          <Input
            label="Course Name"
            value={formData.name || ""}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Credit Hours"
              type="number"
              min={1}
              max={20}
              value={formData.hours || ""}
              onChange={(e) => setFormData({ ...formData, hours: parseInt(e.target.value) || 0 })}
            />

            <Select
              label="Difficulty"
              value={formData.difficulty || "Easy"}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as Difficulty })}
              options={translatedDifficultyOptions}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              value={formData.status || "Not Started"}
              onChange={(e) => handleStatusChange(e.target.value)}
              options={translatedStatusOptions}
            />

            <Select
              label="Semester"
              value={String(formData.semester || 1)}
              onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
              options={[
                { value: "1", label: "Fall" },
                { value: "2", label: "Spring" },
                { value: "3", label: "Summer" },
              ]}
            />
          </div>

          <Input
            label="Year"
            type="number"
            min={2020}
            value={formData.year || ""}
            onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
          />

          <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">AOU Grade</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Input
                  label="Numeric Grade (0-100)"
                  type="number"
                  min={0}
                  max={100}
                  value={numericGrade}
                  onChange={(e) => handleNumericGradeChange(e.target.value)}
                  error={gradeError || undefined}
                  placeholder="e.g. 85"
                />
              </div>

              <Select
                label="Letter Grade"
                value={selectedLetterGrade}
                onChange={(e) => handleLetterGradeChange(e.target.value)}
                options={[{ value: "", label: "Select grade..." }, ...aouLetterGradeOptions]}
              />
            </div>

            {formData.gpaValue !== undefined && !isFailed && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">GPA Points:</span>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {formData.gpaValue.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {isFailed && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              <div>
                <p className="text-sm font-semibold text-red-700 dark:text-red-400">Failed Course</p>
                <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                  This course will contribute 0.00 GPA points and will not count toward earned credits.
                  {isRetake && " This is a retake attempt."}
                </p>
                {isRetake && (
                  <Badge variant="warning" className="mt-2">
                    Retake #{formData.retakeCount}
                  </Badge>
                )}
              </div>
            </div>
          )}

          <Input
            label="Prerequisites (comma separated)"
            value={prerequisitesInput}
            onChange={(e) => setPrerequisitesInput(e.target.value)}
            placeholder="e.g. EL111, MT131"
          />
        </div>

        <DialogFooter className="gap-2">
          {isDefaultCourse && (
            <Button variant="outline" onClick={handleRestoreDefaults}>
              Restore defaults
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

