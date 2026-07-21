"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  BookOpen,
  Target,
  CheckCircle2,
  Clock,
  TrendingUp,
  ArrowRight,
  Bot,
  Lightbulb,
  BookMarked,
  Sparkles,
} from "lucide-react";
import { Course } from "@/types/course";
import { useCourseStore } from "@/store/useCourseStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProgressBar } from "@/components/dashboard/ProgressBar";
import { ProgressRing } from "@/components/dashboard/ProgressRing";
import { AIAssistant } from "@/components/roadmap/AIAssistant";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";

export default function Home() {
  const { t } = useLanguage();
  const router = useRouter();
  const {
    courses,
    updateCourse,
    getStats,
    checkPrerequisites,
    getCourseStatus,
    getGPAInfo,
    currentGPA,
    generatedSemesters,
    roadmapMode,
    maxCredits,
  } = useCourseStore();

  const stats = useMemo(() => getStats(), [getStats, courses]);
  const gpaInfo = useMemo(() => getGPAInfo(), [getGPAInfo]);

  // Registered courses (current semester)
  const registeredCourses = useMemo(
    () => courses.filter((c) => c.status === "Registered"),
    [courses]
  );

  // Recommended next courses
  const recommendedCourses = useMemo(() => {
    return courses
      .filter((c) => c.status === "Not Started")
      .filter((c) => {
        if (!c.prerequisites || c.prerequisites.length === 0) return true;
        return c.prerequisites.every((preq) => {
          const preqCourse = courses.find((p) => p.code === preq);
          return preqCourse?.status === "Completed";
        });
      })
      .slice(0, 4);
  }, [courses]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-6">
        {/* Page Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-3 py-1 text-xs font-medium text-[var(--primary)] shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t("dashboard.study.momentum")}</span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)] tracking-tight">
              {t("dashboard.academic.overview")}
            </h1>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">
              {stats.progressPercentage < 100
                ? t("dashboard.credit.hours.completed", { completed: stats.completedHours, total: stats.totalHours })
                : t("dashboard.all.completed")}
            </p>
          </div>
        </div>

        <Card className="overflow-hidden border-[var(--primary)]/15 bg-gradient-to-br from-[var(--primary)]/10 via-[var(--card)] to-[var(--success)]/10">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[var(--primary)]">{t("dashboard.next.best.move")}</p>
                <h2 className="mt-2 text-xl font-semibold text-[var(--foreground)] tracking-tight">
                  {recommendedCourses[0] ? t("dashboard.keep.momentum", { code: recommendedCourses[0].code }) : t("dashboard.on.track")}
                </h2>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                  {t("dashboard.review.semester")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => router.push("/courses")}>{t("dashboard.open.courses")}</Button>
                <Button variant="outline" size="sm" onClick={() => router.push("/ai-advisor")}>{t("dashboard.ask.ai")}</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Row - 6 key metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <StatCard
            title={t("dashboard.current.cgpa")}
            value={currentGPA.toFixed(2)}
            icon={TrendingUp}
            accent="info"
          />
          <StatCard
            title={t("dashboard.completed.hours")}
            value={stats.completedHours}
            icon={CheckCircle2}
            accent="success"
          />
          <StatCard
            title={t("dashboard.remaining.hours")}
            value={stats.remainingHours}
            icon={Clock}
            accent="warning"
          />
          <StatCard
            title={t("dashboard.completion")}
            value={`${stats.progressPercentage}%`}
            icon={Target}
            accent="info"
          />
          <StatCard
            title={t("dashboard.completed.count")}
            value={`${stats.completedCourses}`}
            icon={BookOpen}
            subtitle={t("dashboard.of") + " " + stats.totalCourses}
            accent="success"
          />
          <StatCard
            title={t("dashboard.remaining.count")}
            value={`${stats.remainingCourses}`}
            icon={BookMarked}
            subtitle={t("dashboard.courses.left")}
            accent="warning"
          />
        </div>

        {/* Progress Section */}
        <Card className="glass-panel border-[var(--border)]/80">
          <CardContent className="p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="shrink-0">
                <ProgressRing
                  percentage={stats.progressPercentage}
                  size={96}
                  strokeWidth={6}
                  valueLabel={`${stats.completedHours}/${stats.totalHours}`}
                />
              </div>
              <div className="flex-1 w-full">
                <h3 className="text-sm font-medium text-[var(--foreground)] mb-3">
                  {t("dashboard.degree.progress")}
                </h3>
                <ProgressBar
                  completed={stats.completedHours}
                  total={stats.totalHours}
                />
                <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                  <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--success-muted)] soft-ring">
                    <p className="text-sm font-semibold text-[var(--success)]">{stats.completedHours}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{t("dashboard.earned")}</p>
                  </div>
                  <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--info-muted)] soft-ring">
                    <p className="text-sm font-semibold text-[var(--info)]">{stats.registeredHours}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{t("dashboard.in.progress")}</p>
                  </div>
                  <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--warning-muted)] soft-ring">
                    <p className="text-sm font-semibold text-[var(--warning)]">{stats.remainingHours}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{t("dashboard.remaining")}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Semester */}
        {registeredCourses.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4.5 w-4.5 text-[var(--primary)]" />
                <h2 className="text-sm font-semibold text-[var(--foreground)]">{t("dashboard.current.semester")}</h2>
              </div>
              <span className="text-xs text-[var(--muted-foreground)]">
                {registeredCourses.length} {t("dashboard.current.semester.courses")} · {registeredCourses.reduce((s, c) => s + c.hours, 0)} {t("dashboard.current.semester.credits")}
              </span>
            </div>
            <div className="space-y-2">
              {registeredCourses.map((course) => (
                <div
                  key={course.code}
                  className="flex items-center justify-between px-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]/80 shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--info-muted)] text-[var(--info)]">
                      <BookOpen className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)] truncate">
                        {course.code}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)] truncate">
                        {course.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-[var(--muted-foreground)]">{course.hours} {t("common.hours")}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--info-muted)] text-[var(--info)]">
                      {t("dashboard.registered.badge")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Courses */}
        {recommendedCourses.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4.5 w-4.5 text-[var(--warning)]" />
                <h2 className="text-sm font-semibold text-[var(--foreground)]">{t("dashboard.recommended.courses")}</h2>
              </div>
              <Link
                href="/roadmap"
                className="text-xs font-medium text-[var(--primary)] hover:text-[var(--primary)]/80 transition-colors inline-flex items-center gap-1"
              >
                {t("dashboard.full.roadmap")}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {recommendedCourses.map((course) => (
                <div
                  key={course.code}
                  className="flex items-center justify-between px-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]/80 shadow-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--foreground)]">{course.code}</p>
                    <p className="text-xs text-[var(--muted-foreground)] truncate">{course.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-[var(--muted-foreground)]">{course.hours} {t("common.hours")}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--success-muted)] text-[var(--success)]">
                        {t("dashboard.available.badge")}
                      </span>
                    </div>
                  </div>
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--success-muted)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          <Link
            href="/courses"
            className="flex items-center gap-2 px-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]/80 text-sm text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
          >
            <BookOpen className="h-4 w-4 text-[var(--primary)]" />
            <span>{t("dashboard.links.courses")}</span>
          </Link>
          <Link
            href="/roadmap"
            className="flex items-center gap-2 px-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]/80 text-sm text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
          >
            <GraduationCap className="h-4 w-4 text-[var(--primary)]" />
            <span>{t("dashboard.links.roadmap")}</span>
          </Link>
          <Link
            href="/transcript"
            className="flex items-center gap-2 px-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]/80 text-sm text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
          >
            <TrendingUp className="h-4 w-4 text-[var(--primary)]" />
            <span>{t("dashboard.links.gpa")}</span>
          </Link>
          <Link
            href="/graduation"
            className="flex items-center gap-2 px-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]/80 text-sm text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
          >
            <Target className="h-4 w-4 text-[var(--primary)]" />
            <span>{t("dashboard.links.graduation")}</span>
          </Link>
        </div>
      </main>

      {/* AI Assistant - Floating Button */}
      <AIAssistant
        courses={courses}
        semesters={generatedSemesters}
        mode={roadmapMode}
        currentGPA={currentGPA}
        maxCredits={maxCredits}
      />
    </div>
  );
}

