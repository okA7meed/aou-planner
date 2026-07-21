"use client";

import { useState, useEffect, useCallback } from "react";
import { Course, Difficulty, Status, AouLetterGrade } from "@/types/course";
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
import { cn } from "@/lib/utils";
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
  onOpenChange: (open: boolean) => void;
  onSave: (code: string, updates: Partial<Course>) => void;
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

export function EditCourseDialog({
  course,
  open,
  onOpenChange,
  onSave,
}: EditCourseDialogProps) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<Partial<Course>>({});

  const translatedDifficultyOptions = difficultyOptions.map(opt => ({ ...opt, label: t(opt.label) }));
  const translatedStatusOptions = statusOptions.map(opt => ({ ...opt, label: t(opt.label) }));
  const translatedGradeOptions = [{ value: "", label: t("edit.dialog.select.grade") }, ...aouLetterGradeOptions];
  const [prerequisitesInput, setPrerequisitesInput] = useState("");
  const [numericGrade, setNumericGrade] = useState<string>("");
  const [selectedLetterGrade, setSelectedLetterGrade] = useState<string>("");
  const [gradeError, setGradeError] = useState<string | null>(null);

  // Sync form data when course changes
  useEffect(() => {
    if (course) {
      setFormData({
        name: course.name,
        hours: course.hours,
        difficulty: course.difficulty,
        status: course.status,
        prerequisites: course.prerequisites,
        aouNumericGrade: course.aouNumericGrade,
        aouLetterGrade: course.aouLetterGrade,
        gpaValue: course.gpaValue,
        retakeCount: course.retakeCount,
        isRetakeAttempt: course.isRetakeAttempt,
      });
      setPrerequisitesInput(course.prerequisites.join(", "));
      
      // Restore grade fields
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
  }, [course]);

  // When numeric grade changes, auto-update letter grade and GPA points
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

  // When letter grade is selected, auto-update GPA points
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
    
    // Set a mid-range numeric grade when letter is selected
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

  // When status changes to Completed, auto-set a default grade if none exists
  const handleStatusChange = useCallback((status: string) => {
    setFormData((prev) => {
      const updates = { ...prev, status: status as Status };
      
      // If marking as completed and no grade set, set a default
      if (status === "Completed" && !prev.aouNumericGrade && !prev.aouLetterGrade) {
        updates.aouNumericGrade = 50;
        updates.aouLetterGrade = "D" as AouLetterGrade;
        updates.gpaValue = 1.5;
        setNumericGrade("50");
        setSelectedLetterGrade("D");
      }
      
      // If marking as failed, set grade to fail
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

  const handleSave = () => {
    if (!course) return;

    // Validation
    if (gradeError) {
      toast.error(t("edit.dialog.error.grade"));
      return;
    }

    const prerequisites = prerequisitesInput
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    const updates: Partial<Course> = {
      ...formData,
      prerequisites,
      hours: Number(formData.hours) || course.hours,
    };

    if (!updates.name?.trim()) {
      toast.error("Course name is required");
      return;
    }

    if (!updates.hours || updates.hours < 1) {
      toast.error("Credit hours must be at least 1");
      return;
    }

    onSave(course.code, updates);
    
    if (updates.aouLetterGrade === "Fail") {
      toast.error(`${course.code} marked as Failed`);
    } else if (updates.status === "Completed" && updates.aouLetterGrade) {
      toast.success(`${course.code} completed with ${updates.aouLetterGrade}`);
    } else {
      toast.success(`${course.code} updated successfully`);
    }
    
    onOpenChange(false);
  };

  if (!course) return null;

  const isFailed = formData.aouLetterGrade === "Fail" || formData.status === "Failed";
  const isRetake = formData.retakeCount && formData.retakeCount > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Edit Course: {course.code}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Course Info */}
          <Input
            label="Course Name"
            value={formData.name || ""}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <Input
            label="Credit Hours"
            type="number"
            min={1}
            max={20}
            value={formData.hours || ""}
            onChange={(e) =>
              setFormData({ ...formData, hours: parseInt(e.target.value) || 0 })
            }
          />

          <Select
            label="Difficulty"
            value={formData.difficulty || "Easy"}
            onChange={(e) =>
              setFormData({
                ...formData,
                difficulty: e.target.value as Difficulty,
              })
            }
            options={difficultyOptions}
          />

          <Select
            label="Status"
            value={formData.status || "Not Started"}
            onChange={(e) => handleStatusChange(e.target.value)}
            options={statusOptions}
          />

          {/* AOU Grade Section */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
              AOU Grade
            </h3>
            
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Numeric Grade Input */}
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

              {/* Letter Grade Select */}
              <Select
                label="Letter Grade"
                value={selectedLetterGrade}
                onChange={(e) => handleLetterGradeChange(e.target.value)}
                options={[
                  { value: "", label: "Select grade..." },
                  ...aouLetterGradeOptions,
                ]}
              />
            </div>

            {/* Auto-computed GPA Points Display */}
            {formData.gpaValue !== undefined && !isFailed && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  GPA Points:
                </span>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {formData.gpaValue.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Failed Course Warning */}
          {isFailed && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                  Failed Course
                </p>
                <p className="text-xs text-red-600 dark:text-red-300 mt-1">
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

          {/* Prerequisites */}
          <Input
            label="Prerequisites (comma separated)"
            value={prerequisitesInput}
            onChange={(e) => setPrerequisitesInput(e.target.value)}
            placeholder="e.g. EL111, MT131"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

