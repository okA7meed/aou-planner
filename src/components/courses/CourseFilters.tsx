"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Difficulty, Status } from "@/types/course";
import { motion } from "framer-motion";
import { useLanguage } from "@/lib/language-provider";

type SortBy = "code" | "hours" | "difficulty" | "status";

interface CourseFiltersProps {
  searchCode: string;
  searchName: string;
  statusFilter: string;
  difficultyFilter: string;
  sortBy: SortBy;
  onSearchCodeChange: (value: string) => void;
  onSearchNameChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onDifficultyFilterChange: (value: string) => void;
  onSortByChange: (value: SortBy) => void;
}

export function CourseFilters({
  searchCode,
  searchName,
  statusFilter,
  difficultyFilter,
  sortBy,
  onSearchCodeChange,
  onSearchNameChange,
  onStatusFilterChange,
  onDifficultyFilterChange,
  onSortByChange,
}: CourseFiltersProps) {
  const { t } = useLanguage();

  const statusOptions = [
    { value: "all", label: t("courses.all.statuses") },
    { value: "Completed", label: t("common.completed") },
    { value: "Registered", label: t("common.registered") },
    { value: "Not Started", label: t("common.not.started") },
  ];

  const difficultyOptions = [
    { value: "all", label: t("courses.all.difficulties") },
    { value: "Easy", label: t("common.difficulty.easy") },
    { value: "Normal", label: t("common.difficulty.normal") },
    { value: "Medium", label: t("common.difficulty.medium") },
    { value: "Hard", label: t("common.difficulty.hard") },
    { value: "Very Hard", label: t("common.difficulty.very.hard") },
  ];

  const sortOptions = [
    { value: "code", label: t("courses.code") },
    { value: "hours", label: t("courses.hours") },
    { value: "difficulty", label: t("courses.difficulty") },
    { value: "status", label: t("courses.status") },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-5 shadow-lg shadow-gray-200/50 dark:shadow-black/20"
    >
      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal className="h-4 w-4 text-gray-400" />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("courses.filters")}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder={t("courses.search.code")}
            value={searchCode}
            onChange={(e) => onSearchCodeChange(e.target.value)}
            className="flex h-10 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 pl-9 pr-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-colors"
          />
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder={t("courses.search.name")}
            value={searchName}
            onChange={(e) => onSearchNameChange(e.target.value)}
            className="flex h-10 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 pl-9 pr-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-colors"
          />
        </div>

        <Select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          options={statusOptions}
        />

        <Select
          value={difficultyFilter}
          onChange={(e) => onDifficultyFilterChange(e.target.value)}
          options={difficultyOptions}
        />

        <Select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as SortBy)}
          options={sortOptions}
        />
      </div>
    </motion.div>
  );
}
