"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap,
  TrendingUp,
  Target,
  Calculator,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { Course, GPAInfo } from "@/types/course";
import { cn } from "@/lib/utils";
import { calculateWhatIfGPA, calculateGPAValue } from "@/lib/roadmapEngine";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface GPAEditorProps {
  currentGPA: number;
  targetGPA: number;
  gpaInfo: GPAInfo;
  courses: Course[];
  onCurrentGPAChange: (gpa: number) => void;
  onTargetGPAChange: (gpa: number) => void;
}

const GRADE_OPTIONS = [
  { value: "4.0", label: "A / A+ (4.0)" },
  { value: "3.7", label: "A- (3.7)" },
  { value: "3.3", label: "B+ (3.3)" },
  { value: "3.0", label: "B (3.0)" },
  { value: "2.7", label: "B- (2.7)" },
  { value: "2.3", label: "C+ (2.3)" },
  { value: "2.0", label: "C (2.0)" },
  { value: "1.7", label: "C- (1.7)" },
  { value: "1.3", label: "D+ (1.3)" },
  { value: "1.0", label: "D (1.0)" },
  { value: "0.0", label: "F (0.0)" },
];

export function GPAEditor({
  currentGPA,
  targetGPA,
  gpaInfo,
  courses,
  onCurrentGPAChange,
  onTargetGPAChange,
}: GPAEditorProps) {
  const [showSimulator, setShowSimulator] = useState(false);
  const [simCourse, setSimCourse] = useState("");
  const [simGrade, setSimGrade] = useState("4.0");

  const remainingCourses = useMemo(
    () =>
      courses.filter((c) => c.status !== "Completed").map((c) => ({
        value: c.code,
        label: `${c.code} - ${c.name}`,
      })),
    [courses]
  );

  // What-If calculation
  const whatIfResult = useMemo(() => {
    if (!simCourse || !simGrade) return null;
    const course = courses.find((c) => c.code === simCourse);
    if (!course) return null;

    const completedCourses = courses.map((c) => ({
      ...c,
      gpaValue: c.gpaValue ?? 3.0,
    }));
    const result = calculateWhatIfGPA(
      completedCourses,
      simGrade,
      course.hours,
      course.hours
    );
    return result;
  }, [courses, simCourse, simGrade]);

  // GPA needed to reach target
  const gpaNeeded = useMemo(() => {
    const remainingHours = courses
      .filter((c) => c.status !== "Completed")
      .reduce((s, c) => s + c.hours, 0);

    if (remainingHours === 0) return 0;

    const currentPoints = gpaInfo.totalGradePoints;
    const totalCreditsAfter = gpaInfo.totalCreditsAttempted + remainingHours;
    const neededPoints = targetGPA * totalCreditsAfter - currentPoints;
    const avgGradeNeeded = neededPoints / remainingHours;

    return Math.max(0, Math.min(4.0, avgGradeNeeded));
  }, [courses, targetGPA, gpaInfo]);

  const gpaDifference = currentGPA - targetGPA;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Current GPA */}
        <div className="rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Current CGPA
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={4}
              step={0.01}
              value={currentGPA || ""}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0 && val <= 4) {
                  onCurrentGPAChange(val);
                }
              }}
              className="w-20 text-2xl font-bold bg-transparent border-b-2 border-blue-500 focus:outline-none text-gray-900 dark:text-white text-center"
            />
            <span className="text-sm text-gray-400">/ 4.0</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs">
            <span
              className={cn(
                "font-medium",
                gpaInfo.currentGPA >= 3.5
                  ? "text-emerald-500"
                  : gpaInfo.currentGPA >= 2.5
                  ? "text-amber-500"
                  : "text-red-500"
              )}
            >
              {gpaInfo.currentGPA >= 3.5
                ? "Excellent"
                : gpaInfo.currentGPA >= 2.5
                ? "Good"
                : "Needs Improvement"}
            </span>
          </div>
        </div>

        {/* Target GPA */}
        <div className="rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-4 w-4 text-emerald-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Target GPA
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={4}
              step={0.1}
              value={targetGPA || ""}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0 && val <= 4) {
                  onTargetGPAChange(val);
                }
              }}
              className="w-20 text-2xl font-bold bg-transparent border-b-2 border-emerald-500 focus:outline-none text-gray-900 dark:text-white text-center"
            />
            <span className="text-sm text-gray-400">/ 4.0</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs">
            {gpaDifference < 0 ? (
              <span className="text-emerald-500 font-medium flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Need ~{gpaNeeded.toFixed(2)} avg grade
              </span>
            ) : (
              <span className="text-emerald-500 font-medium">
                Already achieved! 🎉
              </span>
            )}
          </div>
        </div>

        {/* Max Possible GPA */}
        <div className="rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-purple-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Max Possible GPA
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {gpaInfo.maxPossibleGPA.toFixed(2)}
            </span>
            <span className="text-sm text-gray-400">/ 4.0</span>
          </div>
          <div className="mt-2 text-xs text-gray-400">
            If all remaining courses get A+
          </div>
        </div>
      </div>

      {/* What-If GPA Simulator */}
      <div>
        <button
          onClick={() => setShowSimulator(!showSimulator)}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
        >
          <Calculator className="h-4 w-4" />
          What-If GPA Simulator
          <ChevronDown
            className={cn(
              "h-3 w-3 transition-transform duration-200",
              showSimulator && "rotate-180"
            )}
          />
        </button>

        {showSimulator && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-4 rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Select
                label="Course"
                value={simCourse}
                onChange={(e) => setSimCourse(e.target.value)}
                options={[
                  { value: "", label: "Select a course..." },
                  ...remainingCourses,
                ]}
              />

              <Select
                label="Expected Grade"
                value={simGrade}
                onChange={(e) => setSimGrade(e.target.value)}
                options={GRADE_OPTIONS}
              />

              <div className="flex items-center justify-center p-2">
                {whatIfResult ? (
                  <div className="text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      New GPA
                    </p>
                    <p
                      className={cn(
                        "text-2xl font-bold",
                        whatIfResult.newGPA >= targetGPA
                          ? "text-emerald-500"
                          : "text-amber-500"
                      )}
                    >
                      {whatIfResult.newGPA.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-400">
                      Change: {(whatIfResult.newGPA - currentGPA) >= 0 ? "+" : ""}
                      {(whatIfResult.newGPA - currentGPA).toFixed(2)}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 text-center">
                    Select a course and grade to see the impact
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

