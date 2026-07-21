"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  BookOpen,
  Lock,
  AlertTriangle,
  GraduationCap,
  Target,
  Calendar,
  Sparkles,
} from "lucide-react";
import {
  Course,
  GeneratedSemester,
  GPAInfo,
  DashboardStats,
} from "@/types/course";
import { cn } from "@/lib/utils";

interface ProgressDashboardProps {
  courses: Course[];
  semesters: GeneratedSemester[];
  stats: DashboardStats;
  gpaInfo: GPAInfo;
  hardestRemaining: Course | null;
  graduationPrediction: {
    totalSemesters: number;
    estimatedYear: number;
    estimatedSemester: string;
    totalCredits: number;
  } | null;
}

import { useLanguage } from "@/lib/language-provider";

export function ProgressDashboard({
  courses,
  semesters,
  stats,
  gpaInfo,
  hardestRemaining,
  graduationPrediction,
}: ProgressDashboardProps) {
  const { t } = useLanguage();
  const registeredCourses = useMemo(
    () => courses.filter((c) => c.status === "Registered"),
    [courses]
  );
  const lockedCourses = useMemo(
    () =>
      courses.filter((c) => {
        if (c.status === "Completed" || c.status === "Registered") return false;
        if (c.prerequisites.length === 0) return false;
        return !c.prerequisites.every((p) => {
          const preq = courses.find((pc) => pc.code === p);
          return preq?.status === "Completed";
        });
      }),
    [courses]
  );
  const availableCourses = useMemo(
    () =>
      courses.filter((c) => {
        if (c.status === "Completed" || c.status === "Registered") return false;
        if (c.status === "Failed") return true;
        if (c.prerequisites.length === 0) return true;
        return c.prerequisites.every((p) => {
          const preq = courses.find((pc) => pc.code === p);
          return preq?.status === "Completed";
        });
      }),
    [courses]
  );

  const upcomingSemester = useMemo(() => {
    if (semesters.length === 0) return null;
    return semesters[0];
  }, [semesters]);

  const widgets = [
    {
      titleKey: "progress.todays.progress",
      value: `${stats.progressPercentage}%`,
      subtitle: t("progress.courses.detail", { count: stats.completedCourses, hours: stats.totalCourses }),
      icon: TrendingUp,
      color: "from-blue-500 to-indigo-500",
    },
    {
      titleKey: "progress.upcoming.semester",
      value: upcomingSemester ? upcomingSemester.name : t("progress.generate.roadmap"),
      subtitle: upcomingSemester
        ? t("progress.courses.detail", { count: upcomingSemester.courses.length, hours: upcomingSemester.totalHours })
        : t("progress.generate.first"),
      icon: Calendar,
      color: "from-violet-500 to-purple-500",
    },
    {
      titleKey: "progress.available.courses",
      value: availableCourses.length.toString(),
      subtitle: t("progress.hours.available", { hours: availableCourses.reduce((s, c) => s + c.hours, 0) }),
      icon: BookOpen,
      color: "from-emerald-500 to-teal-500",
    },
    {
      titleKey: "progress.locked.courses",
      value: lockedCourses.length.toString(),
      subtitle: lockedCourses.length > 0 ? 
        t("progress.locked.detail", { courses: lockedCourses.slice(0, 3).map((c) => c.code).join(", ") + (lockedCourses.length > 3 ? "..." : "") }) : 
        t("progress.none.locked"),
      icon: Lock,
      color: "from-amber-500 to-orange-500",
    },
    {
      titleKey: "progress.hardest.remaining",
      value: hardestRemaining?.code || t("progress.all.completed"),
      subtitle: hardestRemaining
        ? t("progress.hardest.detail", { difficulty: hardestRemaining.difficulty, hours: hardestRemaining.hours })
        : t("progress.all.completed"),
      icon: AlertTriangle,
      color: "from-red-500 to-rose-500",
    },
    {
      titleKey: "progress.credits.remaining",
      value: `${stats.remainingHours}`,
      subtitle: t("progress.credits.remaining.detail", { total: stats.totalHours }),
      icon: Target,
      color: "from-cyan-500 to-blue-500",
    },
    {
      titleKey: "progress.current.gpa",
      value: gpaInfo.currentGPA.toFixed(2),
      subtitle: gpaInfo.maxPossibleGPA > 0
        ? t("progress.max.possible", { gpa: gpaInfo.maxPossibleGPA.toFixed(2) })
        : t("progress.no.grades"),
      icon: Sparkles,
      color: "from-pink-500 to-rose-500",
    },
    {
      titleKey: "progress.estimated.graduation",
      value: graduationPrediction
        ? t("progress.semester.name", { semester: `Year ${graduationPrediction.estimatedYear}` })
        : t("progress.generate.first"),
      subtitle: graduationPrediction
        ? graduationPrediction.estimatedSemester
        : t("progress.generate.first"),
      icon: GraduationCap,
      color: "from-emerald-500 to-green-500",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {widgets.map((widget, i) => {
        const Icon = widget.icon;
        return (
          <motion.div
            key={widget.titleKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className={cn(
              "relative overflow-hidden rounded-2xl border p-4 transition-all duration-300",
              "bg-white/80 dark:bg-gray-800/80 border-gray-200/50 dark:border-gray-700/50",
              "hover:shadow-lg hover:-translate-y-0.5"
            )}
          >
            <div className="flex items-start justify-between mb-2">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {t(widget.titleKey)}
              </p>
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br",
                  widget.color
                )}
              >
                <Icon className="h-4 w-4 text-white" />
              </div>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white truncate">
              {widget.value}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">
              {widget.subtitle}
            </p>
            <div
              className={cn(
                "absolute -bottom-4 -right-4 h-16 w-16 rounded-full opacity-10",
                widget.color.replace("from-", "bg-").split(" ")[0]
              )}
              style={{
                background: `radial-gradient(circle, currentColor 0%, transparent 70%)`,
              }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}

