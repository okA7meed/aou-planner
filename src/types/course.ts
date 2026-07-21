export type Difficulty = "Easy" | "Normal" | "Medium" | "Hard" | "Very Hard";

export type Status = "Completed" | "Registered" | "Not Started" | "Dropped" | "Withdrawn" | "Failed";

export type RoadmapMode = "graduate-fast" | "balanced" | "high-gpa";

// ============================================================
// AOU GPA Types
// ============================================================

export type AouLetterGrade = "A" | "B+" | "B" | "C+" | "C" | "D" | "Fail";

export interface AouGradeInfo {
  letter: AouLetterGrade;
  minNumeric: number;
  maxNumeric: number;
  gpaPoints: number;
}

export interface AouClassification {
  label: string;
  minCGPA: number;
  maxCGPA: number;
  color: string;
}

export interface Course {
  code: string;
  name: string;
  hours: number;
  difficulty: Difficulty;
  status: Status;
  prerequisites: string[];
  year: number;
  semester: number;
  grade?: string;
  gpaValue?: number;
  retakeCount?: number;
  /** AOU numeric grade (0-100) */
  aouNumericGrade?: number;
  /** AOU letter grade */
  aouLetterGrade?: AouLetterGrade;
  /** Whether this course attempt is a retake */
  isRetakeAttempt?: boolean;
}

export interface SemesterGroup {
  year: number;
  semester: number;
  courses: Course[];
  totalHours: number;
}

export interface GeneratedSemester {
  id: string;
  name: string;
  year: number;
  semester: number;
  courses: Course[];
  totalHours: number;
  averageDifficulty: number;
  difficultyLabel: DifficultyLabel;
  completionPercentage: number;
  warnings: string[];
}

export type DifficultyLabel = "🟢 Easy" | "🟡 Moderate" | "🟠 Challenging" | "🔴 Very Challenging";

export interface DashboardStats {
  completedHours: number;
  registeredHours: number;
  remainingHours: number;
  totalHours: number;
  completedCourses: number;
  registeredCourses: number;
  remainingCourses: number;
  totalCourses: number;
  progressPercentage: number;
}

export interface GPAInfo {
  currentGPA: number;
  expectedGPA: number;
  totalGradePoints: number;
  totalCreditsAttempted: number;
  maxPossibleGPA: number;
}

export interface WhatIfGPAResult {
  newGPA: number;
  newTotalGradePoints: number;
  newTotalCredits: number;
  gradePointsEarned: number;
  creditsEarned: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface Notification {
  id: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  timestamp: string;
  read: boolean;
}

export interface CourseRecommendation {
  course: Course;
  reason: string;
  priority: number;
}

export interface RoadmapState {
  mode: RoadmapMode;
  maxCreditsPerSemester: number;
  includeSummer: boolean;
  generatedSemesters: GeneratedSemester[];
  currentGPA: number;
  targetGPA: number;
  achievements: Achievement[];
  notifications: Notification[];
}

