"use client";

import { motion } from "framer-motion";
import { RoadmapMode } from "@/types/course";
import { cn } from "@/lib/utils";
import {
  Rocket,
  Scale,
  Target,
} from "lucide-react";

interface ModeSelectorProps {
  mode: RoadmapMode;
  onModeChange: (mode: RoadmapMode) => void;
  maxCredits: number;
  onMaxCreditsChange: (credits: number) => void;
  includeSummer: boolean;
  onIncludeSummerChange: (include: boolean) => void;
}

const modes = [
  {
    id: "graduate-fast" as RoadmapMode,
    title: "Graduate Fast",
    description: "Maximize credits per semester to finish as soon as possible",
    icon: Rocket,
    color: "from-orange-500 to-red-500",
    shadow: "shadow-orange-500/20",
  },
  {
    id: "balanced" as RoadmapMode,
    title: "Balanced",
    description: "Mix difficult and easy courses with 16-20 credit hours per semester",
    icon: Scale,
    color: "from-blue-500 to-indigo-500",
    shadow: "shadow-blue-500/20",
  },
  {
    id: "high-gpa" as RoadmapMode,
    title: "High GPA",
    description: "Spread hard courses across semesters for optimal GPA",
    icon: Target,
    color: "from-emerald-500 to-teal-500",
    shadow: "shadow-emerald-500/20",
  },
];

export function ModeSelector({
  mode,
  onModeChange,
  maxCredits,
  onMaxCreditsChange,
  includeSummer,
  onIncludeSummerChange,
}: ModeSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = mode === m.id;
          return (
            <motion.button
              key={m.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onModeChange(m.id)}
              className={cn(
                "relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300",
                "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm",
                isActive
                  ? "border-blue-500 dark:border-blue-400 shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/20"
                  : "border-gray-200/50 dark:border-gray-700/50 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg"
              )}
            >
              {/* Gradient bar */}
              <div
                className={cn(
                  "absolute top-0 left-0 right-0 h-1 bg-gradient-to-r",
                  m.color
                )}
              />

              <div className="flex items-start gap-3 mt-1">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br",
                    m.color,
                    m.shadow
                  )}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3
                    className={cn(
                      "font-semibold text-sm",
                      isActive
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-900 dark:text-white"
                    )}
                  >
                    {m.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                    {m.description}
                  </p>
                </div>
              </div>

              {isActive && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-3 right-3"
                >
                  <div className="h-4 w-4 rounded-full bg-blue-500 flex items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-white" />
                  </div>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-6 p-4 rounded-2xl bg-white/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
            Max Credits/Semester
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onMaxCreditsChange(Math.max(12, maxCredits - 3))}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-lg font-medium"
            >
              −
            </button>
            <span className="w-10 text-center font-bold text-lg text-gray-900 dark:text-white">
              {maxCredits}
            </span>
            <button
              onClick={() => onMaxCreditsChange(Math.min(24, maxCredits + 3))}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-lg font-medium"
            >
              +
            </button>
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <div
            className={cn(
              "relative h-6 w-11 rounded-full transition-colors duration-200",
              includeSummer
                ? "bg-blue-500"
                : "bg-gray-300 dark:bg-gray-600"
            )}
            onClick={() => onIncludeSummerChange(!includeSummer)}
          >
            <div
              className={cn(
                "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200",
                includeSummer && "translate-x-5"
              )}
            />
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Include Summer Semesters
          </span>
        </label>
      </div>
    </div>
  );
}

