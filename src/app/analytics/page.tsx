"use client";

import { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import { useCourseStore } from "@/store/useCourseStore";
import { Header } from "@/components/layout/Header";
import { Charts } from "@/components/dashboard/Charts";
import { GPADashboard } from "@/components/gpa/GPADashboard";
import { GradeAnalytics } from "@/components/gpa/GradeAnalytics";
import { ExpectedGPASimulator } from "@/components/gpa/ExpectedGPASimulator";

import { useLanguage } from "@/lib/language-provider";

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const {
    courses,
    resetCourses,
    importCourses,
    exportCourses,
    getStats,
  } = useCourseStore();

  const stats = useMemo(() => getStats(), [getStats, courses]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header
        onReset={resetCourses}
        onImport={importCourses}
        onExport={exportCourses}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 space-y-8">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="h-5 w-5 text-[var(--primary)]" />
          <h1 className="text-xl font-semibold text-[var(--foreground)]">{t("analytics.title")}</h1>
        </div>

        {/* GPA Dashboard */}
        <GPADashboard courses={courses} />

        {/* Charts */}
        <Charts stats={stats} courses={courses} />

        {/* Grade Analytics */}
        <GradeAnalytics courses={courses} />

        {/* Expected GPA Simulator */}
        <ExpectedGPASimulator courses={courses} />
      </main>
    </div>
  );
}

