"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  Plus,
  X,
} from "lucide-react";
import { Course } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";
import {
  calculateExpectedGpa,
  getAouClassification,
  getClassificationColor,
  numericToLetterGrade,
  letterToGpaPoints,
  validateNumericGrade,
} from "@/lib/aouGpaEngine";

interface ExpectedGPASimulatorProps {
  courses: Course[];
}

interface HypotheticalGrade {
  code: string;
  numericGrade: number;
}

export function ExpectedGPASimulator({ courses }: ExpectedGPASimulatorProps) {
  const { t } = useLanguage();
  const [showSimulator, setShowSimulator] = useState(false);
  const [hypotheticalGrades, setHypotheticalGrades] = useState<HypotheticalGrade[]>([]);

  const availableCourses = useMemo(
    () =>
      courses
        .filter((c) => c.status !== "Completed")
        .map((c) => ({
          value: c.code,
          label: `${c.code} - ${c.name}`,
        })),
    [courses]
  );

  const result = useMemo(() => {
    if (hypotheticalGrades.length === 0) return null;
    return calculateExpectedGpa(courses, hypotheticalGrades);
  }, [courses, hypotheticalGrades]);

  const addCourse = () => {
    if (availableCourses.length === 0) return;
    setHypotheticalGrades((prev) => [
      ...prev,
      { code: "", numericGrade: 50 },
    ]);
  };

  const removeCourse = (index: number) => {
    setHypotheticalGrades((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCourse = (index: number, updates: Partial<HypotheticalGrade>) => {
    setHypotheticalGrades((prev) =>
      prev.map((g, i) => (i === index ? { ...g, ...updates } : g))
    );
  };

  const gpaDifference = result ? result.cgpaDifference : 0;

  return (
    <div className="space-y-4">
      {/* Toggle Button */}
      <button
        onClick={() => setShowSimulator(!showSimulator)}
        className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
      >
        <Calculator className="h-4 w-4" />
        {t("simulator.title")}
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform duration-200",
            showSimulator && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {showSimulator && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-5 shadow-lg"
          >
            {/* Results Summary */}
            {result && (
              <div className="grid gap-3 sm:grid-cols-3 mb-5">
                <div className="text-center p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t("simulator.expected.semester.gpa")}</p>
                  <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    {result.expectedSemesterGpa.toFixed(2)}
                  </p>
                </div>
                <div className="text-center p-3 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t("simulator.expected.cgpa")}</p>
                  <p className="text-xl font-bold text-purple-600 dark:text-purple-400">
                    {result.expectedCGPA.toFixed(2)}
                  </p>
                  <span className="text-xs text-purple-400">
                    ({t("simulator.current", { gpa: result.currentCGPA.toFixed(2) })})
                  </span>
                </div>
                <div className="text-center p-3 rounded-xl border" style={{
                  borderColor: gpaDifference >= 0 ? '#10b981' : '#ef4444',
                  backgroundColor: gpaDifference >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                }}>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t("simulator.difference")}</p>
                  <div className="flex items-center justify-center gap-1">
                    {gpaDifference > 0 ? (
                      <TrendingUp className="h-5 w-5 text-emerald-500" />
                    ) : gpaDifference < 0 ? (
                      <TrendingDown className="h-5 w-5 text-red-500" />
                    ) : (
                      <Minus className="h-5 w-5 text-gray-400" />
                    )}
                    <span className={cn(
                      "text-xl font-bold",
                      gpaDifference >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                    )}>
                      {gpaDifference >= 0 ? "+" : ""}{gpaDifference.toFixed(2)}
                    </span>
                  </div>
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold border mt-1",
                    getClassificationColor(result.expectedClassification.color)
                  )}>
                    {result.expectedClassification.label}
                  </span>
                </div>
              </div>
            )}

            {/* Course Selection */}
            <div className="space-y-3">
              {hypotheticalGrades.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  {t("simulator.empty.hint")}
                </p>
              )}

              {hypotheticalGrades.map((hypo, index) => (
                <div key={index} className="flex items-start gap-2">
                  <div className="flex-1 grid gap-2 sm:grid-cols-2">
                    <Select
                      value={hypo.code}
                      onChange={(e) => updateCourse(index, { code: e.target.value })}
                      options={[
                        { value: "", label: t("simulator.select.course") },
                        ...availableCourses,
                      ]}
                    />
                    {hypo.code && (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={hypo.numericGrade || ""}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && val >= 0 && val <= 100) {
                              updateCourse(index, { numericGrade: val });
                            } else if (e.target.value === "") {
                              updateCourse(index, { numericGrade: 0 });
                            }
                          }}
                          placeholder={t("simulator.grade.placeholder")}
                        />
                        <span className="text-xs text-gray-500 dark:text-gray-400 min-w-[40px]">
                          {hypo.code ? numericToLetterGrade(hypo.numericGrade) : "-"}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeCourse(index)}
                    className="shrink-0 mt-6 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Course Button */}
            <div className="mt-3 flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={addCourse}
                disabled={availableCourses.length === 0}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                {t("simulator.add.course")}
              </Button>

              {hypotheticalGrades.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setHypotheticalGrades([])}
                  className="text-gray-400"
                >
                  {t("simulator.clear.all")}
                </Button>
              )}
            </div>

            {/* Info */}
            <p className="mt-3 text-[11px] text-gray-400 dark:text-gray-500">
              <Sparkles className="h-3 w-3 inline mr-1" />
              {t("simulator.footer.hint")}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

