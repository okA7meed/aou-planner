"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Clock,
  AlertTriangle,
  GraduationCap,
} from "lucide-react";
import { GeneratedSemester as GeneratedSemesterType, Course } from "@/types/course";
import { cn } from "@/lib/utils";
import { DifficultyBadge } from "@/components/ui/badge";
import { DIFFICULTY_COLORS } from "@/lib/roadmapEngine";
import { useLanguage } from "@/lib/language-provider";

interface GeneratedSemesterProps {
  semester: GeneratedSemesterType;
  index: number;
  allCourses: Course[];
  onMoveCourse?: (courseCode: string, fromSemesterId: string, toSemesterId: string) => void;
}

export function GeneratedSemesterCard({
  semester,
  index,
  allCourses,
  onMoveCourse,
}: GeneratedSemesterProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const { t } = useLanguage();

  const completedInSemester = semester.courses.filter((c) =>
    allCourses.find((ac) => ac.code === c.code && ac.status === "Completed")
  ).length;
  const completionPct =
    semester.courses.length > 0
      ? Math.round((completedInSemester / semester.courses.length) * 100)
      : 0;

  const difficultyColor = DIFFICULTY_COLORS[semester.difficultyLabel] || "bg-gray-500";

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, courseCode: string) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({
      courseCode,
      fromSemesterId: semester.id,
    }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    try {
      const data = JSON.parse(e.dataTransfer.getData("text/plain"));
      if (data.fromSemesterId !== semester.id && onMoveCourse) {
        onMoveCourse(data.courseCode, data.fromSemesterId, semester.id);
      }
    } catch {
      // Invalid drag data
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl border transition-all duration-200",
        "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm",
        semester.warnings.length > 0
          ? "border-amber-300 dark:border-amber-700"
          : "border-gray-200/50 dark:border-gray-700/50",
        dragOver && "border-blue-400 dark:border-blue-500 ring-2 ring-blue-400/30 scale-[1.01]",
        "shadow-lg shadow-gray-200/50 dark:shadow-black/20"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Semester Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-500/25">
            {index + 1}
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {semester.name}
            </h3>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" />
                {semester.totalHours} {t("semester.hours")}
              </span>
              <span className={cn("flex items-center gap-1 text-xs", difficultyColor.replace("bg-", "text-"))}>
                <span className={cn("h-2 w-2 rounded-full", difficultyColor)} />
                {semester.difficultyLabel}
              </span>
              <span className="text-xs text-gray-400">
                {t("semester.complete.percent", { pct: completionPct })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {semester.warnings.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-amber-500">
              <AlertTriangle className="h-4 w-4" />
              <span className="hidden sm:inline">{semester.warnings.length}</span>
            </div>
          )}
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg transition-transform duration-200",
              "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300"
            )}
          >
            {isOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </div>
        </div>
      </button>

      {/* Course List */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2">
              {semester.courses.map((course, i) => {
                const isCompleted = allCourses.find(
                  (c) => c.code === course.code && c.status === "Completed"
                );
                return (
                  <div
                    key={course.code}
                    draggable
                    onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent<HTMLDivElement>, course.code)}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl transition-all duration-200",
                      "bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600/50",
                      "hover:border-blue-200 dark:hover:border-blue-700 hover:shadow-md",
                      "cursor-grab active:cursor-grabbing",
                      isCompleted && "opacity-60"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex items-center gap-1">
                        {isCompleted && (
                          <GraduationCap className="h-4 w-4 text-emerald-500 shrink-0" />
                        )}
                        <span className="font-mono text-xs font-semibold text-gray-700 dark:text-gray-300">
                          {course.code}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate hidden sm:inline">
                        {course.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-gray-400">{course.hours}{t("common.hours")}</span>
                      <DifficultyBadge difficulty={course.difficulty} />
                    </div>
                  </div>
                );
              })}

              {/* Semester total & warnings */}
              <div className="flex items-center justify-between pt-2 mt-2 border-t border-gray-100 dark:border-gray-700/50">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Clock className="h-4 w-4" />
                  {t("semester.total.hours", { hours: semester.totalHours })}
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <span
                    className={cn("h-2 w-2 rounded-full", difficultyColor)}
                  />
                  {t("semester.avg.difficulty", { avg: semester.averageDifficulty.toFixed(1) })}
                </div>
              </div>

              {/* Warnings */}
              {semester.warnings.length > 0 && (
                <div className="mt-2 space-y-1">
                  {semester.warnings.map((warning, wi) => (
                    <div
                      key={wi}
                      className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded-lg"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

