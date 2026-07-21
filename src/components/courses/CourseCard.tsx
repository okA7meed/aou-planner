"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MoreHorizontal, Edit3, RefreshCw, Trash2, Clock, AlertTriangle, CheckCircle, Lock } from "lucide-react";
import { Course } from "@/types/course";
import { DifficultyBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { numericToLetterGrade, letterToGpaPoints } from "@/lib/aouGpaEngine";
import { useLanguage } from "@/lib/language-provider";

interface CourseCardProps {
  course: Course;
  onEdit: (course: Course) => void;
  onReplace: (course: Course) => void;
  onDelete: (course: Course) => void;
  status: "completed" | "registered" | "locked" | "available";
  missingPrerequisites: string[];
}

export function CourseCard({ course, onEdit, onReplace, onDelete, status, missingPrerequisites }: CourseCardProps) {
  const { t } = useLanguage();
  const [showActions, setShowActions] = useState(false);
  const isLocked = status === "locked";
  const isCompleted = status === "completed";
  const isRegistered = status === "registered";
  const isFailed = course.status === "Failed" || course.aouLetterGrade === "Fail";
  const isRetaken = course.isRetakeAttempt || (course.retakeCount !== undefined && course.retakeCount > 0);

  // Get grade info for display
  const letterGrade = course.aouLetterGrade || 
    (course.aouNumericGrade !== undefined ? numericToLetterGrade(course.aouNumericGrade) : undefined);
  const gpaPoints = course.aouNumericGrade !== undefined 
    ? letterToGpaPoints(numericToLetterGrade(course.aouNumericGrade))
    : (course.aouLetterGrade ? letterToGpaPoints(course.aouLetterGrade) : course.gpaValue);

  const borderColor = isFailed
    ? "border-l-red-500"
    : isCompleted
    ? "border-l-emerald-500"
    : isRegistered
    ? "border-l-blue-500"
    : isLocked
    ? "border-l-gray-400 dark:border-l-gray-600"
    : "border-l-transparent";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg shadow-gray-200/50 dark:shadow-black/20 transition-all duration-300 hover:shadow-xl",
        borderColor,
        "border-l-4",
        isLocked && "opacity-60 grayscale-[30%]",
        !isLocked && "hover:-translate-y-0.5"
      )}
    >
      {/* Status indicator top bar */}
      {isFailed && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-rose-400" />
      )}
      {isCompleted && !isFailed && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-emerald-400" />
      )}
      {isRegistered && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-400" />
      )}
      {isLocked && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-400 to-gray-300 dark:from-gray-600 dark:to-gray-500" />
      )}

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="space-y-1">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight">
              {course.code}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
              {course.name}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <DifficultyBadge difficulty={course.difficulty} />
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowActions((prev) => !prev);
                }}
                className="rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {showActions && (
                <div className="absolute right-0 top-full z-20 mt-2 w-40 rounded-xl border border-gray-200 bg-white p-1 shadow-xl dark:border-gray-700 dark:bg-gray-900">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowActions(false);
                      onEdit(course);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <Edit3 className="h-4 w-4" />
                    {t("course.card.edit")}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowActions(false);
                      onReplace(course);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <RefreshCw className="h-4 w-4" />
                    {t("course.card.replace")}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowActions(false);
                      onDelete(course);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                    {t("course.card.delete")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <StatusBadge status={course.status} />
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Clock className="h-3 w-3" />
            {course.hours} {course.hours === 1 ? t("course.card.hr") : t("course.card.hours")}
          </span>
        </div>

        {/* Grade Display for Completed/Failed Courses */}
        {(isCompleted || isFailed) && letterGrade && (
          <div className="mb-3 flex items-center gap-2">
            <span className={cn(
              "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold",
              isFailed
                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
            )}>
              {letterGrade}
            </span>
            {gpaPoints !== undefined && (
              <span className={cn(
                "text-xs font-medium",
                isFailed ? "text-red-500" : "text-gray-500 dark:text-gray-400"
              )}>
                {gpaPoints.toFixed(2)} {t("course.card.pts")}
              </span>
            )}
            {course.aouNumericGrade !== undefined && (
              <span className="text-xs text-gray-400">
                {t("course.card.grade.display", { grade: course.aouNumericGrade })}
              </span>
            )}
          </div>
        )}

        {/* Failed Warning Badge */}
        {isFailed && (
          <div className="mb-3 flex items-center gap-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 px-2.5 py-1.5 border border-red-200 dark:border-red-800">
            <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0" />
          <span className="text-[11px] font-medium text-red-700 dark:text-red-400">
              {t("course.card.failed.zero")}
            </span>
          </div>
        )}

        {/* Retake Badge */}
        {isRetaken && (
          <div className="mb-3 flex items-center gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1.5 border border-amber-200 dark:border-amber-800">
            <RefreshCw className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
              {t("course.card.failed.retake", { count: course.retakeCount || 1 })}
            </span>
          </div>
        )}

        {course.prerequisites.length > 0 && (
          <div className="mb-3">
            <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
              {t("course.card.prerequisites")}
            </p>
            <div className="flex flex-wrap gap-1">
              {course.prerequisites.map((preq) => {
                const isMissing = missingPrerequisites.includes(preq);
                return (
                  <span
                    key={preq}
                    className={cn(
                      "inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium",
                      isMissing
                        ? "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 ring-1 ring-red-200 dark:ring-red-800"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                    )}
                  >
                    {preq}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/50">
          <div className="flex items-center gap-1.5">
            {isLocked ? (
              <span className="flex items-center gap-1 text-xs text-red-500">
                <Lock className="h-3.5 w-3.5" />
                {t("course.card.locked")}
              </span>
            ) : isFailed ? (
              <span className="flex items-center gap-1 text-xs text-red-500">
                <AlertTriangle className="h-3.5 w-3.5" />
                {t("course.card.failed.available")}
              </span>
            ) : isCompleted ? (
              <span className="flex items-center gap-1 text-xs text-emerald-500">
                <CheckCircle className="h-3.5 w-3.5" />
                {t("course.card.completed")}
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-blue-500">
                <CheckCircle className="h-3.5 w-3.5" />
                {t("course.card.ready")}
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(course)}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Edit3 className="h-3.5 w-3.5 mr-1" />
            {t("course.card.edit")}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

