"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { ScrollText, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCourseStore } from "@/store/useCourseStore";
import { TranscriptView } from "@/components/gpa/TranscriptView";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";

import { useLanguage } from "@/lib/language-provider";

export default function TranscriptPage() {
  const { t } = useLanguage();
  const {
    courses,
    resetCourses,
    importCourses,
    exportCourses,
    loaded,
  } = useCourseStore();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <Header
        onReset={resetCourses}
        onImport={importCourses}
        onExport={exportCourses}
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("transcript.back")}
            </Link>
            <div className="flex items-center gap-2">
              <ScrollText className="h-5 w-5 text-blue-500" />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {t("transcript.title")}
              </h1>
            </div>
          </div>

          <TranscriptView courses={courses} />
        </motion.div>
      </main>
    </div>
  );
}

