"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, Clock } from "lucide-react";
import { SemesterGroup, Course } from "@/types/course";
import { CourseCard } from "./CourseCard";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";

interface SemesterSectionProps {
  semester: SemesterGroup;
  onEditCourse: (course: Course) => void;
  onReplaceCourse: (course: Course) => void;
  onDeleteCourse: (course: Course) => void;
  getCourseStatus: (course: Course) => "completed" | "registered" | "locked" | "available";
  getMissingPrereqs: (course: Course) => string[];
}

const semesterNames: Record<number, string> = {
  1: "semester.first",
  2: "semester.second",
};

export function SemesterSection({
  semester,
  onEditCourse,
  onReplaceCourse,
  onDeleteCourse,
  getCourseStatus,
  getMissingPrereqs,
}: SemesterSectionProps) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(true);

  const completedCount = semester.courses.filter(
    (c) => c.status === "Completed"
  ).length;
  const totalCount = semester.courses.length;

  return (
    <div className="mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200",
          "bg-gray-50/80 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800/80",
          "border border-gray-200/50 dark:border-gray-700/50"
        )}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-200",
              "bg-gradient-to-br from-blue-500 to-indigo-500 text-white"
            )}
          >
            {isOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </div>
          <div className="text-left">
            <span className="font-semibold text-gray-900 dark:text-white">
              {t("semester.year.label", { year: semester.year, semester: t(semesterNames[semester.semester]) })}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {semester.totalHours} {t("semester.hours")}
              </span>
              <span className="text-xs text-gray-400">|</span>
              <span className="text-xs text-emerald-500">
                {t("semester.section.completed", { completed: completedCount, total: totalCount })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1">
            {semester.courses.map((c) => {
              const status = getCourseStatus(c);
              return (
                <div
                  key={c.code}
                  className={cn(
                    "h-2 w-2 rounded-full transition-all",
                    status === "completed" && "bg-emerald-500",
                    status === "registered" && "bg-blue-500",
                    status === "locked" && "bg-red-400",
                    status === "available" && "bg-gray-300 dark:bg-gray-600"
                  )}
                  title={`${c.code}: ${t("common." + c.status.toLowerCase().replace(/\s+/g, "."))}`}
                />
              );
            })}
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
              {semester.courses.map((course, index) => (
                <motion.div
                  key={course.code}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.03 }}
                >
                  <CourseCard
                    course={course}
                    onEdit={onEditCourse}
                    onReplace={onReplaceCourse}
                    onDelete={onDeleteCourse}
                    status={getCourseStatus(course)}
                    missingPrerequisites={getMissingPrereqs(course)}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

