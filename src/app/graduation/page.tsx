"use client";

import { useMemo } from "react";
import { CalendarCheck, GraduationCap, Target, BookOpen, TrendingUp, Award, Clock } from "lucide-react";
import { useCourseStore } from "@/store/useCourseStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { useLanguage } from "@/lib/language-provider";

export default function GraduationPage() {
  const { t, isRTL } = useLanguage();
  const {
    courses,
    getStats,
    getGraduationPrediction,
    generatedSemesters,
    currentGPA,
  } = useCourseStore();

  const stats = useMemo(() => getStats(), [getStats, courses]);
  const prediction = getGraduationPrediction();

  const remainingCourses = useMemo(
    () => courses.filter((c) => c.status !== "Completed" && c.status !== "Dropped"),
    [courses]
  );

  const estimatedSemesters = useMemo(() => {
    const remainingHours = remainingCourses.reduce((s, c) => s + c.hours, 0);
    return Math.ceil(remainingHours / 18);
  }, [remainingCourses]);

  const estimatedYears = Math.ceil(estimatedSemesters / 2);

  const formatGraduationDate = () => {
    const now = new Date();
    const year = now.getFullYear() + estimatedYears;
    return `${prediction || `Year ${year}`}`;
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-2 mb-6">
          <CalendarCheck className="h-5 w-5 text-[var(--primary)]" />
          <h1 className="text-xl font-semibold text-[var(--foreground)]">{t("graduation.title")}</h1>
        </div>

        {/* Graduation Overview */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-muted)]">
                <GraduationCap className="h-8 w-8 text-[var(--primary)]" />
              </div>
              <div className="flex-1">
              <p className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wide">{t("graduation.estimated")}</p>
                <p className="text-2xl font-semibold text-[var(--foreground)] mt-1">{formatGraduationDate()}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-[var(--muted-foreground)]">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {t("graduation.semesters.remaining", { count: estimatedSemesters })}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {t("graduation.hours.to.complete", { hours: stats.remainingHours })}
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-[var(--foreground)]">{stats.progressPercentage}%</p>
                <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.overall.progress")}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.completed.hours")}</p>
                <BookOpen className="h-4 w-4 text-[var(--success)]" />
              </div>
              <p className="text-xl font-semibold text-[var(--foreground)]">{stats.completedHours}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.of.total", { total: stats.totalHours })}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.remaining.hours")}</p>
                <Target className="h-4 w-4 text-[var(--warning)]" />
              </div>
              <p className="text-xl font-semibold text-[var(--foreground)]">{stats.remainingHours}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.to.graduate")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.courses.left")}</p>
                <BookOpen className="h-4 w-4 text-[var(--info)]" />
              </div>
              <p className="text-xl font-semibold text-[var(--foreground)]">{stats.remainingCourses}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.not.started")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.current.gpa")}</p>
                <Award className="h-4 w-4 text-[var(--primary)]" />
              </div>
              <p className="text-xl font-semibold text-[var(--foreground)]">{currentGPA.toFixed(2)}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.cgpa")}</p>
            </CardContent>
          </Card>
        </div>

        {/* Graduation Progress Bar */}
        <Card>
          <CardHeader>
            <CardTitle>{t("graduation.credit.completion")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--muted-foreground)]">{t("graduation.credit.completion")}</span>
                <span className="font-medium text-[var(--foreground)]">{stats.progressPercentage}%</span>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[var(--primary)] transition-all duration-1000 ease-out"
                  style={{ width: `${stats.progressPercentage}%` }}
                />
              </div>
              <div className="flex justify-between text-sm">
                <div className="text-center">
                  <p className="font-semibold text-[var(--foreground)]">{stats.completedHours}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.earned")}</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-[var(--foreground)]">{stats.registeredHours}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.in.progress")}</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-[var(--foreground)]">{stats.remainingHours}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.remaining")}</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-[var(--foreground)]">{stats.totalHours}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{t("graduation.total")}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Remaining Courses */}
        {remainingCourses.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("graduation.remaining.courses.title", { count: remainingCourses.length })}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {remainingCourses.slice(0, 10).map((course) => (
                  <div
                    key={course.code}
                    className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0"
                  >
                    <div>
                      <span className="text-sm font-medium text-[var(--foreground)]">{course.code}</span>
                      <span className="text-sm text-[var(--muted-foreground)] ml-2">{course.name}</span>
                    </div>
                    <span className="text-xs text-[var(--muted-foreground)]">{course.hours} {t("common.hours")}</span>
                  </div>
                ))}
                {remainingCourses.length > 10 && (
                  <Link href="/courses" className="block text-center text-sm text-[var(--primary)] pt-2">
                    {t("graduation.view.all", { count: remainingCourses.length })}
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action */}
        <div className="text-center py-4">
          <Link href="/roadmap">
            <Button className="bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90">
              {t("graduation.view.roadmap")}
              <TrendingUp className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

