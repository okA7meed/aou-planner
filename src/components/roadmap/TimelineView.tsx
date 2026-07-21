"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { GeneratedSemester } from "@/types/course";
import { cn } from "@/lib/utils";
import { DIFFICULTY_COLORS } from "@/lib/roadmapEngine";
import { GraduationCap } from "lucide-react";

interface TimelineViewProps {
  semesters: GeneratedSemester[];
}

export function TimelineView({ semesters }: TimelineViewProps) {
  const years = useMemo(() => {
    const yearMap = new Map<number, GeneratedSemester[]>();
    semesters.forEach((sem) => {
      const existing = yearMap.get(sem.year) || [];
      existing.push(sem);
      yearMap.set(sem.year, existing);
    });
    return Array.from(yearMap.entries()).sort(([a], [b]) => a - b);
  }, [semesters]);

  if (semesters.length === 0) return null;

  const lastSem = semesters[semesters.length - 1];
  const totalYears = lastSem.year - (semesters[0]?.year || 0) + 1;

  return (
    <div className="relative">
      {/* Vertical connecting line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-emerald-500 opacity-30" />

      <div className="space-y-0">
        {years.map(([year, yearSemesters], yearIndex) => (
          <div key={year} className="relative">
            {/* Year node */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: yearIndex * 0.1 }}
              className="flex items-center gap-4 mb-4 ml-2"
            >
              <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 shadow-lg shadow-blue-500/25">
                <span className="text-sm font-bold text-white">{year}</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Year {yearIndex + 1}
              </h3>
            </motion.div>

            {/* Semester cards */}
            <div className="ml-14 space-y-3 mb-6">
              {yearSemesters.map((sem, semIndex) => {
                const diffColor = DIFFICULTY_COLORS[sem.difficultyLabel] || "bg-gray-500";
                return (
                  <motion.div
                    key={sem.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: yearIndex * 0.1 + semIndex * 0.05,
                    }}
                    className={cn(
                      "relative rounded-xl border p-4 transition-all duration-200",
                      "bg-white/80 dark:bg-gray-800/80 border-gray-200/50 dark:border-gray-700/50",
                      "hover:shadow-lg hover:-translate-y-0.5"
                    )}
                  >
                    {/* Connecting dot */}
                    <div className="absolute -left-8 top-5 h-3 w-3 rounded-full border-2 border-white dark:border-gray-900 shadow-md bg-blue-500" />

                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {sem.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {sem.courses.length} courses
                      </span>
                    </div>

                    {/* Course list */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {sem.courses.map((c) => (
                        <span
                          key={c.code}
                          className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        >
                          {c.code}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span>{sem.totalHours} hrs</span>
                      <span className="flex items-center gap-1">
                        <span className={cn("h-1.5 w-1.5 rounded-full", diffColor)} />
                        {sem.difficultyLabel}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Graduation node */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: years.length * 0.1 + 0.2 }}
          className="relative flex items-center gap-4 ml-2 pt-2"
        >
          <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 animate-pulse">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              Graduation 🎓
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Estimated completion: Year {totalYears}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

