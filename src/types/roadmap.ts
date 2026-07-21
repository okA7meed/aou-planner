import { Course, DifficultyLabel, GeneratedSemester, RoadmapMode } from "./course";

export interface GenerationConfig {
  mode: RoadmapMode;
  maxCredits: number;
  includeSummer: boolean;
  currentGPA: number;
  targetGPA: number;
  completedCourseCodes: string[];
  registeredCourseCodes: string[];
  failedCourseCodes: string[];
  availableCourses: Course[];
}

export interface SemesterPlan {
  id: string;
  name: string;
  year: number;
  semester: number;
  courses: Course[];
  totalHours: number;
  averageDifficulty: number;
  difficultyLabel: DifficultyLabel;
  warnings: string[];
}

export interface RoadmapResult {
  semesters: GeneratedSemester[];
  totalSemesters: number;
  totalYears: number;
  totalCredits: number;
  estimatedGraduationYear: number;
  estimatedGraduationSemester: string;
  overallDifficulty: number;
  overallDifficultyLabel: DifficultyLabel;
}

export interface PrerequisiteCheck {
  courseCode: string;
  ready: boolean;
  missingPrerequisites: string[];
  completedPrerequisites: string[];
}

export interface CoursePlacement {
  course: Course;
  suggestedYear: number;
  suggestedSemester: number;
  reason: string;
  conflicts: string[];
}

export const DIFFICULTY_VALUES: Record<string, number> = {
  Easy: 1,
  Normal: 2,
  Medium: 3,
  Hard: 4,
  "Very Hard": 5,
};

export const DIFFICULTY_THRESHOLDS = {
  easy: { max: 1.5, label: "🟢 Easy" as DifficultyLabel },
  moderate: { max: 2.5, label: "🟡 Moderate" as DifficultyLabel },
  challenging: { max: 3.5, label: "🟠 Challenging" as DifficultyLabel },
  veryChallenging: { max: 5, label: "🔴 Very Challenging" as DifficultyLabel },
};

export const SEMESTER_NAMES: Record<number, string> = {
  1: "First Semester",
  2: "Second Semester",
  3: "Summer Semester",
};

