"use client";

import { useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { Printer, Download } from "lucide-react";
import { Course } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";
import {
  calculateAouGpa,
  calculateSemesterGpa,
  getAouClassification,
  getClassificationColor,
  getAllSemesterGpas,
  numericToLetterGrade,
  letterToGpaPoints,
  isCourseRetaken,
} from "@/lib/aouGpaEngine";

interface TranscriptViewProps {
  courses: Course[];
}

export function TranscriptView({ courses }: TranscriptViewProps) {
  const { t } = useLanguage();
  const printRef = useRef<HTMLDivElement>(null);
  const gpaResult = useMemo(() => calculateAouGpa(courses), [courses]);
  const classification = useMemo(() => getAouClassification(gpaResult.cgpa), [gpaResult.cgpa]);
  const semesterGpas = useMemo(() => getAllSemesterGpas(courses), [courses]);

  // Group courses by semester for transcript
  const semesters = useMemo(() => {
    const groups: Record<string, Course[]> = {};
    
    courses.forEach((course) => {
      const key = `Y${course.year} S${course.semester}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(course);
    });

    return Object.entries(groups)
      .map(([key, courseList]) => ({
        label: key,
        year: courseList[0].year,
        semester: courseList[0].semester,
        courses: courseList.sort((a, b) => a.code.localeCompare(b.code)),
      }))
      .sort((a, b) => a.year - b.year || a.semester - b.semester);
  }, [courses]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Basic CSV export of transcript
    const headers = [t("transcript.code"), t("transcript.course"), t("courses.credit.hours"), t("courses.numeric.grade"), t("courses.letter.grade"), t("courses.gpa.points"), t("transcript.status"), t("transcript.semester.gpa")];
    const rows: string[][] = [];

    semesters.forEach((sem) => {
      sem.courses.forEach((course) => {
        const letterGrade = course.aouLetterGrade || 
          (course.aouNumericGrade !== undefined ? numericToLetterGrade(course.aouNumericGrade) : undefined);
        const gpaPoints = course.aouNumericGrade !== undefined 
          ? letterToGpaPoints(numericToLetterGrade(course.aouNumericGrade)) 
          : (course.aouLetterGrade ? letterToGpaPoints(course.aouLetterGrade) : course.gpaValue);
        const isRetaken = isCourseRetaken(course, courses);
        
        rows.push([
          course.code,
          course.name,
          String(course.hours),
          course.aouNumericGrade !== undefined ? String(course.aouNumericGrade) : "-",
          letterGrade || "-",
          gpaPoints !== undefined ? gpaPoints.toFixed(2) : "-",
          isRetaken ? t("common.retake") : course.status,
          sem.label,
        ]);
      });
    });

    // Add summary
    rows.push([]);
    rows.push([t("transcript.cgpa"), gpaResult.cgpa.toFixed(2)]);
    rows.push([t("transcript.classification"), classification.label]);
    rows.push([t("transcript.total.earned"), String(gpaResult.totalEarnedCredits)]);
    rows.push([t("transcript.total.attempted") || "Total Attempted Credits", String(gpaResult.totalCreditsAttempted)]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aou-transcript.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex justify-end gap-2 print:hidden">
        <Button variant="outline" size="sm" onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-1.5" />
          {t("transcript.print")}
        </Button>
        <Button variant="outline" size="sm" onClick={handleDownload}>
          <Download className="h-4 w-4 mr-1.5" />
          {t("transcript.csv")}
        </Button>
      </div>

      {/* Transcript Content */}
      <div
        ref={printRef}
        className="rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white dark:bg-gray-800 shadow-lg overflow-hidden"
      >
        {/* Transcript Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t("transcript.title")}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t("transprint.subtitle")}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-gray-50/50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t("transcript.cgpa")}</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{gpaResult.cgpa.toFixed(2)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t("transcript.classification")}</p>
            <span className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border",
              getClassificationColor(classification.color)
            )}>
              {classification.label}
            </span>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t("transcript.earned")}</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{gpaResult.totalEarnedCredits}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t("transcript.remaining")}</p>
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
              {Math.max(0, 132 - gpaResult.totalEarnedCredits)}
            </p>
          </div>
        </div>

        {/* Course Table per Semester */}
        <div className="p-6 space-y-8">
          {semesters.map((sem, semIdx) => {
            const semGpa = calculateSemesterGpa(courses, sem.year, sem.semester);
            
            return (
              <motion.div
                key={sem.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: semIdx * 0.05 }}
              >
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  {sem.label}
                </h3>

                {/* Table - Responsive */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-2 px-2 font-medium text-gray-500 dark:text-gray-400">{t("transcript.code")}</th>
                        <th className="text-left py-2 px-2 font-medium text-gray-500 dark:text-gray-400">{t("transcript.course")}</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">{t("transcript.ch")}</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">{t("transcript.grade")}</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">{t("transcript.letter")}</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">{t("transcript.gpa.pts")}</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">{t("transcript.status")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sem.courses.map((course) => {
                        const letterGrade = course.aouLetterGrade || 
                          (course.aouNumericGrade !== undefined ? numericToLetterGrade(course.aouNumericGrade) : undefined);
                        const gpaPoints = course.aouNumericGrade !== undefined 
                          ? letterToGpaPoints(numericToLetterGrade(course.aouNumericGrade))
                          : (course.aouLetterGrade ? letterToGpaPoints(course.aouLetterGrade) : course.gpaValue);
                        const isFailed = (letterGrade === "Fail" || course.status === "Failed");
                        const isRetaken = isCourseRetaken(course, courses);

                        return (
                          <tr key={course.code} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                            <td className="py-2 px-2 font-medium text-gray-900 dark:text-white">{course.code}</td>
                            <td className="py-2 px-2 text-gray-600 dark:text-gray-300 max-w-[200px] truncate">{course.name}</td>
                            <td className="py-2 px-2 text-center text-gray-600 dark:text-gray-300">{course.hours}</td>
                            <td className="py-2 px-2 text-center">
                              {course.aouNumericGrade !== undefined ? (
                                <span className={cn(isFailed ? "text-red-500" : "text-gray-900 dark:text-white")}>
                                  {course.aouNumericGrade}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-2 px-2 text-center">
                              {letterGrade ? (
                                <span className={cn(
                                  "inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                                  isFailed
                                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                )}>
                                  {letterGrade}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-2 px-2 text-center">
                              {gpaPoints !== undefined ? (
                                <span className={cn(
                                  isFailed ? "text-red-500" : "text-gray-900 dark:text-white"
                                )}>
                                  {gpaPoints.toFixed(2)}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-2 px-2 text-center">
                              {isRetaken ? (
                                <Badge variant="warning">{t("common.retake")}</Badge>
                              ) : isFailed ? (
                                <Badge variant="destructive">{t("common.failed.badge")}</Badge>
                              ) : course.status === "Completed" ? (
                                <Badge variant="success">{t("common.passed")}</Badge>
                              ) : (
                                <Badge variant="outline">{course.status}</Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-gray-50 dark:bg-gray-700/50">
                        <td colSpan={2} className="py-2 px-2 font-semibold text-gray-900 dark:text-white">{t("transcript.semester.gpa")}</td>
                        <td className="py-2 px-2 text-center font-semibold text-gray-900 dark:text-white">
                          {semGpa.totalCredits}
                        </td>
                        <td colSpan={2}></td>
                        <td className="py-2 px-2 text-center font-semibold text-blue-600 dark:text-blue-400">
                          {semGpa.semesterGpa.toFixed(2)}
                        </td>
                        <td className="py-2 px-2 text-center font-semibold text-emerald-600 dark:text-emerald-400">
                          {semGpa.earnedCredits} cr
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </motion.div>
            );
          })}

          {/* Final Summary */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20">
                <p className="text-xs text-gray-500 dark:text-gray-400">{t("transcript.overall.cgpa")}</p>
                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{gpaResult.cgpa.toFixed(2)}</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
                <p className="text-xs text-gray-500 dark:text-gray-400">{t("transcript.total.earned")}</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{gpaResult.totalEarnedCredits}</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20">
                <p className="text-xs text-gray-500 dark:text-gray-400">{t("transcript.remaining.credits")}</p>
                <p className="text-lg font-bold text-amber-600 dark:text-amber-400">
                  {Math.max(0, 132 - gpaResult.totalEarnedCredits)}
                </p>
              </div>
              <div className="text-center p-3 rounded-xl bg-purple-50 dark:bg-purple-900/20">
                <p className="text-xs text-gray-500 dark:text-gray-400">Classification</p>
                <span className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border mt-1",
                  getClassificationColor(classification.color)
                )}>
                  {classification.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          body { background: white; }
          .print\\:hidden { display: none !important; }
          @page { margin: 1cm; }
          * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
}

