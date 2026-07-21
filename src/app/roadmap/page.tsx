"use client";

import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Wand2,
  ArrowLeft,
  GraduationCap,
  BarChart3,
  Download,
  Upload,
  FileDown,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { useCourseStore } from "@/store/useCourseStore";
import { ModeSelector } from "@/components/roadmap/ModeSelector";
import { GeneratedSemesterCard } from "@/components/roadmap/GeneratedSemester";
import { TimelineView } from "@/components/roadmap/TimelineView";
import { DependencyGraph } from "@/components/roadmap/DependencyGraph";
import { ProgressDashboard } from "@/components/roadmap/ProgressDashboard";
import { AchievementCards } from "@/components/roadmap/AchievementCards";
import { GPAEditor } from "@/components/roadmap/GPAEditor";
import { AIAssistant } from "@/components/roadmap/AIAssistant";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  exportToJSON,
  exportToCSV,
  exportToPDF,
  downloadFile,
} from "@/lib/exportUtils";
import { toast } from "sonner";
import { useLanguage } from "@/lib/language-provider";

export default function RoadmapPage() {
  const {
    courses,
    roadmapMode,
    maxCredits,
    includeSummer,
    currentGPA,
    targetGPA,
    generatedSemesters,
    achievements,
    setRoadmapMode,
    setMaxCredits,
    setIncludeSummer,
    setCurrentGPA,
    setTargetGPA,
    generateRoadmap,
    setGeneratedSemesters,
    getStats,
    getGPAInfo,
    getGraduationPrediction,
    getHardestRemainingCourse,
    validateCurrentPlan,
  } = useCourseStore();
  const { t } = useLanguage();

  const stats = useMemo(() => getStats(), [getStats]);
  const gpaInfo = useMemo(() => getGPAInfo(), [getGPAInfo]);
  const graduationPrediction = getGraduationPrediction();
  const hardestRemaining = getHardestRemainingCourse();

  const [activeTab, setActiveTab] = useState<"roadmap" | "timeline" | "graph" | "achievements">("roadmap");
  const [validationResult, setValidationResult] = useState<{ valid: boolean; errors: string[] } | null>(null);

  // Handle roadmap generation
  const handleGenerate = useCallback(() => {
    const result = generateRoadmap();
    if (result.length > 0) {
      toast.success(t("roadmap.generated.success", { count: result.length }));
    } else {
      toast.error(t("roadmap.generated.error"));
    }
  }, [generateRoadmap]);

  // Handle course movement between semesters
  const handleMoveCourse = useCallback(
    (courseCode: string, fromSemesterId: string, toSemesterId: string) => {
      if (!generatedSemesters) return;

      const newSemesters = generatedSemesters.map((sem) => {
        if (sem.id === fromSemesterId) {
          return {
            ...sem,
            courses: sem.courses.filter((c) => c.code !== courseCode),
            totalHours: sem.courses
              .filter((c) => c.code !== courseCode)
              .reduce((s, c) => s + c.hours, 0),
          };
        }
        if (sem.id === toSemesterId) {
          const courseToMove = generatedSemesters
            .find((s) => s.id === fromSemesterId)
            ?.courses.find((c) => c.code === courseCode);
          if (courseToMove) {
            return {
              ...sem,
              courses: [...sem.courses, courseToMove],
              totalHours: [...sem.courses, courseToMove].reduce(
                (s, c) => s + c.hours,
                0
              ),
            };
          }
        }
        return sem;
      });

      setGeneratedSemesters(newSemesters);
      toast.success(t("roadmap.moved.course", { code: courseCode }));
    },
    [generatedSemesters, setGeneratedSemesters]
  );

  // Validate current plan
  const handleValidate = useCallback(() => {
    const result = validateCurrentPlan();
    setValidationResult(result);
    if (result.valid) {
      toast.success(t("roadmap.valid.success"));
    } else {
      toast.error(t("roadmap.valid.error", { count: result.errors.length }));
    }
  }, [validateCurrentPlan]);

  // Export handlers
  const handleExportJSON = useCallback(() => {
    const json = exportToJSON(courses, generatedSemesters, achievements, currentGPA);
    downloadFile(json, "aou-roadmap.json", "application/json");
    toast.success(t("roadmap.exported.json"));
  }, [courses, generatedSemesters, achievements, currentGPA]);

  const handleExportCSV = useCallback(() => {
    const csv = exportToCSV(courses);
    downloadFile(csv, "aou-courses.csv", "text/csv");
    toast.success(t("roadmap.exported.csv"));
  }, [courses]);

  const handleExportPrint = useCallback(() => {
    exportToPDF(courses, generatedSemesters, stats);
    toast.success(t("roadmap.exported.print"));
  }, [courses, generatedSemesters, stats]);

  const estimateData = graduationPrediction;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Navigation */}
      <div className="sticky top-0 z-40 border-b border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                {t("roadmap.back")}
              </Link>
              <div className="w-px h-5 bg-gray-200 dark:bg-gray-700" />
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-blue-500" />
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                  {t("roadmap.title")}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleExportJSON}>
                <Download className="h-4 w-4 mr-1" />
                {t("roadmap.export.json")}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleExportCSV}>
                <FileDown className="h-4 w-4 mr-1" />
                {t("roadmap.export.csv")}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleExportPrint}>
                <FileDown className="h-4 w-4 mr-1" />
                {t("roadmap.export.print")}
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 pb-1">
            {[
              { id: "roadmap" as const, label: t("roadmap.tab.roadmap"), icon: Wand2 },
              { id: "timeline" as const, label: t("roadmap.tab.timeline"), icon: BarChart3 },
              { id: "graph" as const, label: t("roadmap.tab.graph"), icon: GraduationCap },
              { id: "achievements" as const, label: t("roadmap.tab.achievements"), icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-all duration-200",
                    activeTab === tab.id
                      ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                      : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Mode Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-blue-500" />
              {t("roadmap.generation.settings")}
            </h2>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleValidate}
                className="text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                {t("roadmap.validate")}
              </Button>
              <Button size="sm" onClick={handleGenerate}>
                <Sparkles className="h-4 w-4 mr-1" />
                {t("roadmap.generate.button")}
              </Button>
            </div>
          </div>
          <ModeSelector
            mode={roadmapMode}
            onModeChange={setRoadmapMode}
            maxCredits={maxCredits}
            onMaxCreditsChange={setMaxCredits}
            includeSummer={includeSummer}
            onIncludeSummerChange={setIncludeSummer}
          />
        </motion.div>

        {/* Validation Results */}
        {validationResult && !validationResult.valid && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium text-red-700 dark:text-red-400">
                {t("roadmap.validation.issues.title")}
              </span>
            </div>
            <ul className="space-y-1">
              {validationResult.errors.map((error, i) => (
                <li key={i} className="text-xs text-red-600 dark:text-red-300 flex items-start gap-2">
                  <span className="mt-1 block h-1 w-1 rounded-full bg-red-400 shrink-0" />
                  {error}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* GPA Editor */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GPAEditor
            currentGPA={currentGPA}
            targetGPA={targetGPA}
            gpaInfo={gpaInfo}
            courses={courses}
            onCurrentGPAChange={setCurrentGPA}
            onTargetGPAChange={setTargetGPA}
          />
        </motion.div>

        {/* Dashboard Widgets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <ProgressDashboard
            courses={courses}
            semesters={generatedSemesters}
            stats={stats}
            gpaInfo={gpaInfo}
            hardestRemaining={hardestRemaining}
            graduationPrediction={estimateData}
          />
        </motion.div>

        {/* Tab Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {activeTab === "roadmap" && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Wand2 className="h-5 w-5 text-blue-500" />
                {t("roadmap.study.plan.title")}
                {generatedSemesters.length > 0 && (
                  <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                    {t("roadmap.semester.count", { count: generatedSemesters.length, hours: generatedSemesters.reduce((s, sem) => s + sem.totalHours, 0) })}
                  </span>
                )}
              </h2>

              {generatedSemesters.length > 0 ? (
                <div className="space-y-4">
                  {generatedSemesters.map((sem, i) => (
                    <GeneratedSemesterCard
                      key={sem.id}
                      semester={sem}
                      index={i}
                      allCourses={courses}
                      onMoveCourse={handleMoveCourse}
                    />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 shadow-lg shadow-blue-500/25 mb-4">
                      <Wand2 className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                      {t("roadmap.ready.title.empty")}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-md mb-4">
                      {t("roadmap.ready.desc.empty")}
                    </p>
                    <Button onClick={handleGenerate}>
                      <Sparkles className="h-4 w-4 mr-1" />
                      {t("roadmap.generate.empty.button")}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "timeline" && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-blue-500" />
                {t("roadmap.timeline.title")}
              </h2>
              {generatedSemesters.length > 0 ? (
                <Card>
                  <CardContent className="p-6">
                    <TimelineView semesters={generatedSemesters} />
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t("roadmap.timeline.empty")}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "graph" && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <GraduationCap className="h-5 w-5 text-blue-500" />
                {t("roadmap.graph.title")}
              </h2>
              <DependencyGraph courses={courses} />
            </div>
          )}

          {activeTab === "achievements" && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-blue-500" />
                {t("roadmap.achievements.title")}
              </h2>
              <AchievementCards achievements={achievements} />
            </div>
          )}
        </motion.div>
      </main>

      {/* AI Assistant */}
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

