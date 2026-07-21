"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap,
  TrendingUp,
  TrendingDown,
  Award,
  BookOpen,
  AlertTriangle,
  Target,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  calculateAouGpa,
  getAouClassification,
  getClassificationColor,
  getSemesterGpaExtremes,
  calculateRemainingCredits,
  calculateGraduationProgress,
  AouGpaResult,
} from "@/lib/aouGpaEngine";
import { Course } from "@/types/course";
import { ProgressRing } from "@/components/dashboard/ProgressRing";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface GPADashboardProps {
  courses: Course[];
}

export function GPADashboard({ courses }: GPADashboardProps) {
  const gpaResult = useMemo(() => calculateAouGpa(courses), [courses]);
  const classification = useMemo(() => getAouClassification(gpaResult.cgpa), [gpaResult.cgpa]);
  const extremes = useMemo(() => getSemesterGpaExtremes(courses), [courses]);
  const remainingCredits = useMemo(() => calculateRemainingCredits(gpaResult.totalEarnedCredits), [gpaResult.totalEarnedCredits]);
  const graduationProgress = useMemo(() => calculateGraduationProgress(gpaResult.totalEarnedCredits), [gpaResult.totalEarnedCredits]);

  return (
    <div className="space-y-4">
      {/* CGPA Hero */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="shrink-0">
              <ProgressRing
                percentage={Math.min((gpaResult.cgpa / 4.0) * 100, 100)}
                size={120}
                strokeWidth={7}
                valueLabel={gpaResult.cgpa.toFixed(2)}
              />
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <p className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider">Current CGPA</p>
                <p className="text-3xl font-bold text-[var(--foreground)]">{gpaResult.cgpa.toFixed(2)} <span className="text-sm font-normal text-[var(--muted-foreground)]">/ 4.00</span></p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border",
                  classification.color
                )}>
                  <Award className="h-3 w-3 mr-1" />
                  {classification.label}
                </span>
                <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-[var(--info-muted)] text-[var(--info)]">
                  <GraduationCap className="h-3 w-3 mr-1" />
                  {gpaResult.totalEarnedCredits} credits earned
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[var(--muted-foreground)]">Earned Credits</p>
            <BookOpen className="h-4 w-4 text-[var(--success)]" />
          </div>
          <p className="text-xl font-bold text-[var(--foreground)]">{gpaResult.totalEarnedCredits}</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">of 132 required</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[var(--muted-foreground)]">Remaining Credits</p>
            <Target className="h-4 w-4 text-[var(--warning)]" />
          </div>
          <p className="text-xl font-bold text-[var(--foreground)]">{remainingCredits}</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">to graduate</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[var(--muted-foreground)]">Highest Semester</p>
            <TrendingUp className="h-4 w-4 text-[var(--success)]" />
          </div>
          {extremes.highest ? (
            <>
              <p className="text-xl font-bold text-[var(--success)]">{extremes.highest.gpa.toFixed(2)}</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Y{extremes.highest.year} S{extremes.highest.semester}
              </p>
            </>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">No data</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[var(--muted-foreground)]">Lowest Semester</p>
            <TrendingDown className="h-4 w-4 text-[var(--danger)]" />
          </div>
          {extremes.lowest ? (
            <>
              <p className="text-xl font-bold text-[var(--danger)]">{extremes.lowest.gpa.toFixed(2)}</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Y{extremes.lowest.year} S{extremes.lowest.semester}
              </p>
            </>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">No data</p>
          )}
        </motion.div>
      </div>

      {/* Failed & Attempted */}
      <div className="grid gap-3 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[var(--muted-foreground)]">Failed Credits</p>
            <AlertTriangle className={cn("h-4 w-4", gpaResult.totalFailedCredits > 0 ? "text-[var(--danger)]" : "text-[var(--muted-foreground)]")} />
          </div>
          <p className={cn(
            "text-xl font-bold",
            gpaResult.totalFailedCredits > 0 ? "text-[var(--danger)]" : "text-[var(--foreground)]"
          )}>
            {gpaResult.totalFailedCredits}
          </p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            {gpaResult.failedCoursesCount} failed course{gpaResult.failedCoursesCount !== 1 ? "s" : ""}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[var(--muted-foreground)]">Attempted Credits</p>
            <BarChart3 className="h-4 w-4 text-[var(--primary)]" />
          </div>
          <p className="text-xl font-bold text-[var(--foreground)]">{gpaResult.totalCreditsAttempted}</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            including {gpaResult.totalFailedCredits} failed
          </p>
        </motion.div>
      </div>

      {/* Graduation Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Graduation Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--muted-foreground)]">
                {gpaResult.totalEarnedCredits} earned / 132 required
              </span>
              <span className="text-sm font-medium text-[var(--foreground)]">
                {graduationProgress}%
              </span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full bg-[var(--primary)]"
                initial={{ width: 0 }}
                animate={{ width: `${graduationProgress}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            </div>
            <div className="grid grid-cols-3 gap-3 text-center pt-2">
              <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--success-muted)]">
                <p className="text-sm font-bold text-[var(--success)]">{gpaResult.totalEarnedCredits}</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">Earned</p>
              </div>
              <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--info-muted)]">
                <p className="text-sm font-bold text-[var(--info)]">{gpaResult.totalCreditsAttempted - gpaResult.totalEarnedCredits}</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">In Progress</p>
              </div>
              <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--warning-muted)]">
                <p className="text-sm font-bold text-[var(--warning)]">{remainingCredits}</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">Remaining</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

