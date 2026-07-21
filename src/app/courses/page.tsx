"use client";

import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Layers, Plus, Sparkles } from "lucide-react";
import { Course } from "@/types/course";
import { useCourseStore } from "@/store/useCourseStore";
import { CourseFilters } from "@/components/courses/CourseFilters";
import { SemesterSection } from "@/components/courses/SemesterSection";
import { EditCourseDialog } from "@/components/courses/EditCourseDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language-provider";

type SortBy = "code" | "hours" | "difficulty" | "status";

export default function CoursesPage() {
  const { t } = useLanguage();
  const {
    courses,
    updateCourse,
    addCourse,
    deleteCourse,
    replaceCourse,
    getSemesters,
    getCourseStatus,
  } = useCourseStore();

  const [editCourse, setEditCourse] = useState<Course | null>(null);
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | "replace">("edit");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [searchCode, setSearchCode] = useState("");
  const [searchName, setSearchName] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortBy>("code");

  const semesters = useMemo(() => getSemesters(), [getSemesters, courses]);

  const handleCreateCourse = () => {
    setEditCourse(null);
    setDialogMode("create");
    setEditDialogOpen(true);
  };

  const handleEditCourse = (course: Course) => {
    setEditCourse(course);
    setDialogMode("edit");
    setEditDialogOpen(true);
  };

  const handleReplaceCourse = (course: Course) => {
    setEditCourse(course);
    setDialogMode("replace");
    setEditDialogOpen(true);
  };

  const handleDeleteCourse = (course: Course) => {
    if (window.confirm(`Delete ${course.code}?`)) {
      deleteCourse(course.code);
    }
  };

  const handleSaveCourse = (code: string, updates: Partial<Course>) => {
    updateCourse(code, updates);
  };

  const handleCreateNewCourse = (course: Course) => {
    addCourse(course);
  };

  const handleReplaceExistingCourse = (oldCode: string, replacement: Course) => {
    replaceCourse(oldCode, replacement);
  };

  const getMissingPrereqs = useMemo(
    () => (course: Course): string[] => {
      if (!course.prerequisites || course.prerequisites.length === 0) return [];
      return course.prerequisites.filter((preq) => {
        const preqCourse = courses.find((c) => c.code === preq);
        return !preqCourse || preqCourse.status !== "Completed";
      });
    },
    [courses]
  );

  const filteredSemesters = useMemo(() => {
    return semesters
      .map((sem) => ({
        ...sem,
        courses: sem.courses
          .filter((course) => {
            const matchesCode = course.code
              .toLowerCase()
              .includes(searchCode.toLowerCase());
            const matchesName = course.name
              .toLowerCase()
              .includes(searchName.toLowerCase());
            const matchesStatus =
              statusFilter === "all" || course.status === statusFilter;
            const matchesDifficulty =
              difficultyFilter === "all" ||
              course.difficulty === difficultyFilter;
            return matchesCode && matchesName && matchesStatus && matchesDifficulty;
          })
          .sort((a, b) => {
            switch (sortBy) {
              case "code":
                return a.code.localeCompare(b.code);
              case "hours":
                return b.hours - a.hours;
              case "difficulty": {
                const diffOrder: Record<string, number> = {
                  Easy: 1,
                  Normal: 2,
                  Medium: 3,
                  Hard: 4,
                  "Very Hard": 5,
                };
                return (diffOrder[b.difficulty] || 0) - (diffOrder[a.difficulty] || 0);
              }
              case "status": {
                const statusOrder: Record<string, number> = {
                  Completed: 1,
                  Registered: 2,
                  "Not Started": 3,
                };
                return (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
              }
              default:
                return 0;
            }
          }),
      }))
      .filter((sem) => sem.courses.length > 0);
  }, [semesters, searchCode, searchName, statusFilter, difficultyFilter, sortBy]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[var(--primary)]" />
            <h1 className="text-xl font-semibold text-[var(--foreground)]">{t("courses.title")}</h1>
          </div>
          <Button onClick={handleCreateCourse} className="gap-2">
            <Plus className="h-4 w-4" />
            {t("courses.add.course")}
          </Button>
        </div>

        <Card className="overflow-hidden border-[var(--primary)]/15 bg-gradient-to-br from-[var(--primary)]/10 via-[var(--card)] to-[var(--success)]/10">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-3 py-1 text-xs font-medium text-[var(--primary)] shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t("courses.sync.map")}</span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-[var(--foreground)] tracking-tight">
                  {t("courses.track.description")}
                </h2>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                  {t("courses.automation.note")}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/80 px-4 py-3 text-sm text-[var(--muted-foreground)] shadow-sm">
                <p className="font-semibold text-[var(--foreground)]">{t("courses.tracked.count", { count: courses.length })}</p>
                <p>{t("courses.completed.so.far", { completed: courses.filter((course) => course.status === "Completed").length })}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <CourseFilters
          searchCode={searchCode}
          searchName={searchName}
          statusFilter={statusFilter}
          difficultyFilter={difficultyFilter}
          sortBy={sortBy}
          onSearchCodeChange={setSearchCode}
          onSearchNameChange={setSearchName}
          onStatusFilterChange={setStatusFilter}
          onDifficultyFilterChange={setDifficultyFilter}
          onSortByChange={setSortBy}
        />

        {/* Semester Sections */}
        <AnimatePresence mode="wait">
          {filteredSemesters.length > 0 ? (
            <motion.div
              key="semesters"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {filteredSemesters.map((sem) => (
                <SemesterSection
                  key={`${sem.year}-${sem.semester}`}
                  semester={sem}
                  onEditCourse={handleEditCourse}
                  onReplaceCourse={handleReplaceCourse}
                  onDeleteCourse={handleDeleteCourse}
                  getCourseStatus={getCourseStatus}
                  getMissingPrereqs={getMissingPrereqs}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--muted)] mb-4">
                <BookOpen className="h-6 w-6 text-[var(--muted-foreground)]" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--foreground)] mb-1">
                {t("courses.no.results")}
              </h3>
              <p className="text-sm text-[var(--muted-foreground)]">
                {t("courses.no.results.desc")}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <EditCourseDialog
        course={editCourse}
        open={editDialogOpen}
        mode={dialogMode}
        existingCourses={courses}
        onOpenChange={setEditDialogOpen}
        onSave={handleSaveCourse}
        onCreate={handleCreateNewCourse}
        onReplace={handleReplaceExistingCourse}
      />
    </div>
  );
}

