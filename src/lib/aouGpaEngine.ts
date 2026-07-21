/**
 * AOU GPA Engine
 * 
 * Official Arab Open University (AOU) GPA System
 * 
 * Grading Scale:
 * A      = 90 - 100 = 4.00
 * B+     = 82 - 89  = 3.50
 * B      = 74 - 81  = 3.00
 * C+     = 66 - 73  = 2.50
 * C      = 58 - 65  = 2.00
 * D      = 50 - 57  = 1.50
 * Fail   = Below 50 = 0.00
 * 
 * Classification:
 * 4.00 – 3.67  → Excellent
 * 3.66 – 3.00  → Very Good
 * 2.99 – 2.33  → Good
 * 2.32 – 2.00  → Fair
 * Below 2.00   → Fail
 */

import { Course, AouLetterGrade, AouGradeInfo, AouClassification } from "@/types/course";

// ============================================================
// AOU Grading Scale Constants
// ============================================================

export const AOU_GRADE_SCALE: AouGradeInfo[] = [
  { letter: "A", minNumeric: 90, maxNumeric: 100, gpaPoints: 4.00 },
  { letter: "B+", minNumeric: 82, maxNumeric: 89, gpaPoints: 3.50 },
  { letter: "B", minNumeric: 74, maxNumeric: 81, gpaPoints: 3.00 },
  { letter: "C+", minNumeric: 66, maxNumeric: 73, gpaPoints: 2.50 },
  { letter: "C", minNumeric: 58, maxNumeric: 65, gpaPoints: 2.00 },
  { letter: "D", minNumeric: 50, maxNumeric: 57, gpaPoints: 1.50 },
  { letter: "Fail", minNumeric: 0, maxNumeric: 49, gpaPoints: 0.00 },
];

export const LETTER_GRADES: AouLetterGrade[] = ["A", "B+", "B", "C+", "C", "D", "Fail"];

// Classification thresholds
export const AOU_CLASSIFICATIONS: AouClassification[] = [
  { label: "Excellent", minCGPA: 3.67, maxCGPA: 4.00, color: "emerald" },
  { label: "Very Good", minCGPA: 3.00, maxCGPA: 3.66, color: "blue" },
  { label: "Good", minCGPA: 2.33, maxCGPA: 2.99, color: "amber" },
  { label: "Fair", minCGPA: 2.00, maxCGPA: 2.32, color: "orange" },
  { label: "Fail", minCGPA: 0.00, maxCGPA: 1.99, color: "red" },
];

// ============================================================
// Grade Conversion Functions
// ============================================================

/**
 * Convert a numeric grade (0-100) to AOU letter grade.
 */
export function numericToLetterGrade(numeric: number): AouLetterGrade {
  if (numeric < 0 || numeric > 100) return "Fail";
  
  for (const grade of AOU_GRADE_SCALE) {
    if (numeric >= grade.minNumeric && numeric <= grade.maxNumeric) {
      return grade.letter;
    }
  }
  return "Fail";
}

/**
 * Convert a numeric grade (0-100) to GPA points using the AOU scale.
 */
export function numericToGpaPoints(numeric: number): number {
  if (numeric < 0 || numeric > 100) return 0.00;
  
  for (const grade of AOU_GRADE_SCALE) {
    if (numeric >= grade.minNumeric && numeric <= grade.maxNumeric) {
      return grade.gpaPoints;
    }
  }
  return 0.00;
}

/**
 * Convert a letter grade to GPA points.
 */
export function letterToGpaPoints(letter: AouLetterGrade): number {
  const grade = AOU_GRADE_SCALE.find((g) => g.letter === letter);
  return grade ? grade.gpaPoints : 0.00;
}

/**
 * Get the numeric range for a letter grade (for display).
 */
export function letterToNumericRange(letter: AouLetterGrade): { min: number; max: number } {
  const grade = AOU_GRADE_SCALE.find((g) => g.letter === letter);
  return grade ? { min: grade.minNumeric, max: grade.maxNumeric } : { min: 0, max: 0 };
}

/**
 * Get full AOU grade info for a numeric grade.
 */
export function getAouGradeInfo(numeric: number): AouGradeInfo {
  if (numeric < 0 || numeric > 100) {
    return { letter: "Fail", minNumeric: 0, maxNumeric: 49, gpaPoints: 0.00 };
  }
  
  for (const grade of AOU_GRADE_SCALE) {
    if (numeric >= grade.minNumeric && numeric <= grade.maxNumeric) {
      return { ...grade };
    }
  }
  return { letter: "Fail", minNumeric: 0, maxNumeric: 49, gpaPoints: 0.00 };
}

/**
 * Validate a numeric grade.
 * Returns an error message if invalid, or null if valid.
 */
export function validateNumericGrade(value: number): string | null {
  if (isNaN(value)) return "Grade must be a number";
  if (value < 0) return "Grade cannot be negative";
  if (value > 100) return "Grade cannot exceed 100";
  return null;
}

// ============================================================
// GPA Calculation Functions
// ============================================================

/**
 * AOU GPA calculation result.
 */
export interface AouGpaResult {
  /** Overall CGPA (credit-hour weighted) */
  cgpa: number;
  /** Total grade points (sum of GPA points × credit hours) */
  totalGradePoints: number;
  /** Total credit hours attempted (completed courses) */
  totalCreditsAttempted: number;
  /** Total earned credit hours (completed courses excluding failed) */
  totalEarnedCredits: number;
  /** Total failed credit hours */
  totalFailedCredits: number;
  /** Total completed credit hours (all completed courses including passed & failed) */
  totalCompletedCredits: number;
  /** Number of failed courses */
  failedCoursesCount: number;
  /** Number of retaken courses */
  retakenCoursesCount: number;
  /** Number of completed courses */
  completedCoursesCount: number;
}

/**
 * Calculate semester GPA for a specific semester.
 * Only includes courses that have a grade (Completed or Failed with numeric grade).
 */
export function calculateSemesterGpa(
  courses: Course[],
  year: number,
  semester: number
): { semesterGpa: number; totalGradePoints: number; totalCredits: number; earnedCredits: number } {
  const semesterCourses = courses.filter(
    (c) => c.year === year && c.semester === semester
  );

  let totalGradePoints = 0;
  let totalCredits = 0;
  let earnedCredits = 0;

  for (const course of semesterCourses) {
    // Only count courses with a numeric grade or completed status
    if (course.aouNumericGrade !== undefined && course.aouNumericGrade !== null) {
      const gpaPoints = numericToGpaPoints(course.aouNumericGrade);
      totalGradePoints += gpaPoints * course.hours;
      totalCredits += course.hours;
      
      // Earned credits only count if not failed
      const letterGrade = numericToLetterGrade(course.aouNumericGrade);
      if (letterGrade !== "Fail") {
        earnedCredits += course.hours;
      }
    } else if (course.aouLetterGrade && course.status === "Completed") {
      const gpaPoints = letterToGpaPoints(course.aouLetterGrade);
      totalGradePoints += gpaPoints * course.hours;
      totalCredits += course.hours;
      
      if (course.aouLetterGrade !== "Fail") {
        earnedCredits += course.hours;
      }
    } else if (course.status === "Completed" && course.gpaValue !== undefined) {
      // Fallback for old data without AOU grades
      totalGradePoints += (course.gpaValue || 0) * course.hours;
      totalCredits += course.hours;
      earnedCredits += course.hours;
    }
  }

  return {
    semesterGpa: totalCredits > 0 ? totalGradePoints / totalCredits : 0,
    totalGradePoints,
    totalCredits,
    earnedCredits,
  };
}

/**
 * Calculate Overall CGPA using the official AOU system.
 * This is the main GPA calculation function - credit-hour weighted.
 * 
 * Rules:
 * - Only completed courses with grades contribute to CGPA
 * - Failed courses: GPA points = 0, hours still count as attempted
 * - Retaken courses: use the NEWEST grade only (not both)
 * - Courses without grades do NOT affect CGPA
 */
export function calculateAouGpa(courses: Course[]): AouGpaResult {
  let totalGradePoints = 0;
  let totalCreditsAttempted = 0;
  let totalEarnedCredits = 0;
  let totalFailedCredits = 0;
  let totalCompletedCredits = 0;
  let failedCoursesCount = 0;
  let retakenCoursesCount = 0;
  let completedCoursesCount = 0;

  // Track retaken courses to only count the newest attempt
  const retakenCodes = findRetakenCourses(courses);

  for (const course of courses) {
    // Only process courses with grades/completion
    if (course.status === "Completed" || course.status === "Failed") {
      let gpaPoints: number;
      let isFailed = false;

      // Determine GPA points from the course data
      if (course.aouNumericGrade !== undefined && course.aouNumericGrade !== null) {
        gpaPoints = numericToGpaPoints(course.aouNumericGrade);
        isFailed = numericToLetterGrade(course.aouNumericGrade) === "Fail";
      } else if (course.aouLetterGrade) {
        gpaPoints = letterToGpaPoints(course.aouLetterGrade);
        isFailed = course.aouLetterGrade === "Fail";
      } else if (course.gpaValue !== undefined) {
        // Fallback for old data - map to AOU scale
        gpaPoints = course.gpaValue;
        isFailed = gpaPoints === 0;
      } else {
        continue; // No grade data, skip
      }

      // Handle retaken courses: only count the newest attempt
      if (retakenCodes.has(course.code) && course.retakeCount && course.retakeCount > 0) {
        // This is a newer attempt for a retaken course
        totalGradePoints += gpaPoints * course.hours;
        totalCreditsAttempted += course.hours;
        completedCoursesCount++;
        retakenCoursesCount++;
        
        if (!isFailed) {
          totalEarnedCredits += course.hours;
        } else {
          totalFailedCredits += course.hours;
          failedCoursesCount++;
        }
        totalCompletedCredits += course.hours;
      } else if (!retakenCodes.has(course.code) || course.retakeCount === undefined || course.retakeCount === 0) {
        // Non-retaken course or original attempt (count it)
        totalGradePoints += gpaPoints * course.hours;
        totalCreditsAttempted += course.hours;
        completedCoursesCount++;
        
        if (!isFailed) {
          totalEarnedCredits += course.hours;
        } else {
          totalFailedCredits += course.hours;
          failedCoursesCount++;
        }
        totalCompletedCredits += course.hours;
      }
      // If it's an old retaken attempt (retakeCount > 0 but we're doing general calc),
      // the newer attempt handles it above. Old attempts are skipped.
    }
  }

  return {
    cgpa: totalCreditsAttempted > 0 ? totalGradePoints / totalCreditsAttempted : 0,
    totalGradePoints,
    totalCreditsAttempted,
    totalEarnedCredits,
    totalFailedCredits,
    totalCompletedCredits,
    failedCoursesCount,
    retakenCoursesCount,
    completedCoursesCount,
  };
}

/**
 * Find courses that have been retaken.
 * Returns a set of course codes that have been retaken.
 */
export function findRetakenCourses(courses: Course[]): Set<string> {
  const retakenCodes = new Set<string>();
  
  for (const course of courses) {
    if (course.retakeCount !== undefined && course.retakeCount > 0) {
      retakenCodes.add(course.code);
    }
  }

  return retakenCodes;
}

/**
 * Detect if a course has been retaken (has a newer attempt).
 */
export function isCourseRetaken(course: Course, allCourses: Course[]): boolean {
  // Check if this course has been completed after being failed
  const sameCourseAttempts = allCourses.filter(
    (c) => c.code === course.code && c.status === "Completed"
  );
  return sameCourseAttempts.length > 1;
}

/**
 * Get the effective grade for a course (newest if retaken).
 */
export function getEffectiveCourseGrade(course: Course, allCourses: Course[]): {
  numericGrade: number | undefined;
  letterGrade: AouLetterGrade | undefined;
  gpaPoints: number;
  isRetaken: boolean;
} {
  const isRetaken = isCourseRetaken(course, allCourses);
  
  // If retaken, find the newest attempt
  if (isRetaken) {
    const attempts = allCourses
      .filter((c) => c.code === course.code && (c.status === "Completed" || c.status === "Failed"))
      .sort((a, b) => {
        const aRetake = a.retakeCount || 0;
        const bRetake = b.retakeCount || 0;
        return bRetake - aRetake;
      });
    
    const newest = attempts[0];
    if (newest) {
      const numeric = newest.aouNumericGrade;
      const letter = newest.aouLetterGrade || (numeric !== undefined ? numericToLetterGrade(numeric) : undefined);
      const points = numeric !== undefined ? numericToGpaPoints(numeric) : 
                     letter ? letterToGpaPoints(letter) : 0;
      return { numericGrade: numeric, letterGrade: letter, gpaPoints: points, isRetaken: true };
    }
  }

  // Not retaken, use course's own data
  const numeric = course.aouNumericGrade;
  const letter = course.aouLetterGrade || (numeric !== undefined ? numericToLetterGrade(numeric) : undefined);
  const points = numeric !== undefined ? numericToGpaPoints(numeric) : 
                 letter ? letterToGpaPoints(letter) : 
                 course.gpaValue || 0;
  
  return { numericGrade: numeric, letterGrade: letter, gpaPoints: points, isRetaken: false };
}

// ============================================================
// AOU Classification
// ============================================================

/**
 * Get the AOU classification for a given CGPA.
 */
export function getAouClassification(cgpa: number): AouClassification {
  for (const classification of AOU_CLASSIFICATIONS) {
    if (cgpa >= classification.minCGPA && cgpa <= classification.maxCGPA) {
      return classification;
    }
  }
  return AOU_CLASSIFICATIONS[AOU_CLASSIFICATIONS.length - 1]; // "Fail"
}

/**
 * Get a Tailwind CSS class for the classification color.
 */
export function getClassificationColor(color: string): string {
  const colorMap: Record<string, string> = {
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800",
    blue: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800",
    amber: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800",
    orange: "text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800",
    red: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800",
  };
  return colorMap[color] || colorMap.red;
}

// ============================================================
// Semester & Credits Utilities
// ============================================================

/**
 * Get all unique semesters with their GPA.
 */
export interface SemesterGpaInfo {
  year: number;
  semester: number;
  semesterGpa: number;
  earnedCredits: number;
  totalCredits: number;
  coursesCount: number;
}

export function getAllSemesterGpas(courses: Course[]): SemesterGpaInfo[] {
  const semesterSet = new Set<string>();
  const semesters: SemesterGpaInfo[] = [];

  for (const course of courses) {
    const key = `${course.year}-${course.semester}`;
    if (!semesterSet.has(key)) {
      semesterSet.add(key);
      const { semesterGpa, earnedCredits, totalCredits } = calculateSemesterGpa(
        courses,
        course.year,
        course.semester
      );
      const semesterCourses = courses.filter(
        (c) => c.year === course.year && c.semester === course.semester
      );
      semesters.push({
        year: course.year,
        semester: course.semester,
        semesterGpa,
        earnedCredits,
        totalCredits,
        coursesCount: semesterCourses.length,
      });
    }
  }

  return semesters.sort((a, b) => a.year - b.year || a.semester - b.semester);
}

/**
 * Calculate remaining credit hours needed for graduation.
 * Assumes 132 total credit hours for AOU CS program.
 */
export function calculateRemainingCredits(
  earnedCredits: number,
  totalRequired: number = 132
): number {
  return Math.max(0, totalRequired - earnedCredits);
}

/**
 * Calculate graduation progress percentage.
 */
export function calculateGraduationProgress(
  earnedCredits: number,
  totalRequired: number = 132
): number {
  return Math.min(100, Math.round((earnedCredits / totalRequired) * 100));
}

/**
 * Get the highest and lowest semester GPA.
 */
export function getSemesterGpaExtremes(courses: Course[]): {
  highest: { gpa: number; year: number; semester: number } | null;
  lowest: { gpa: number; year: number; semester: number } | null;
} {
  const semesters = getAllSemesterGpas(courses).filter((s) => s.semesterGpa > 0);
  
  if (semesters.length === 0) {
    return { highest: null, lowest: null };
  }

  let highest = semesters[0];
  let lowest = semesters[0];

  for (const sem of semesters) {
    if (sem.semesterGpa > highest.semesterGpa) highest = sem;
    if (sem.semesterGpa < lowest.semesterGpa) lowest = sem;
  }

  return {
    highest: { gpa: highest.semesterGpa, year: highest.year, semester: highest.semester },
    lowest: { gpa: lowest.semesterGpa, year: lowest.year, semester: lowest.semester },
  };
}

// ============================================================
// Expected GPA Simulator
// ============================================================

export interface ExpectedGpaResult {
  currentCGPA: number;
  currentClassification: AouClassification;
  expectedSemesterGpa: number;
  expectedCGPA: number;
  expectedClassification: AouClassification;
  cgpaDifference: number;
  totalGradePointsAfter: number;
  totalCreditsAfter: number;
}

/**
 * Simulate what the GPA would be if hypothetical grades are achieved.
 * Does NOT modify any actual course data.
 */
export function calculateExpectedGpa(
  courses: Course[],
  hypotheticalGrades: { code: string; numericGrade: number }[]
): ExpectedGpaResult {
  const currentResult = calculateAouGpa(courses);
  const currentClassification = getAouClassification(currentResult.cgpa);

  // Calculate what would happen with the hypothetical grades
  let totalGradePoints = currentResult.totalGradePoints;
  let totalCreditsAttempted = currentResult.totalCreditsAttempted;
  let hypotheticalSemesterGpa = 0;
  let hypotheticalCredits = 0;
  let hypotheticalPoints = 0;

  // Track retaken courses
  const retakenCodes = findRetakenCourses(courses);

  for (const hypo of hypotheticalGrades) {
    const course = courses.find((c) => c.code === hypo.code);
    if (!course) continue;

    const gpaPoints = numericToGpaPoints(hypo.numericGrade);
    
    // If this course was previously failed, we need to replace the old grade
    if (retakenCodes.has(hypo.code) || course.status === "Failed") {
      // Remove old contribution if it was counted
      if (course.aouNumericGrade !== undefined || course.aouLetterGrade || course.gpaValue !== undefined) {
        const oldGpaPoints = numericToGpaPoints(course.aouNumericGrade ?? 0);
        totalGradePoints -= oldGpaPoints * course.hours;
      }
      // Add new contribution
      totalGradePoints += gpaPoints * course.hours;
      // Credits already counted, don't double count
    } else if (course.status !== "Completed") {
      // New course not yet completed
      totalGradePoints += gpaPoints * course.hours;
      totalCreditsAttempted += course.hours;
    }

    hypotheticalPoints += gpaPoints * course.hours;
    hypotheticalCredits += course.hours;
  }

  hypotheticalSemesterGpa = hypotheticalCredits > 0 ? hypotheticalPoints / hypotheticalCredits : 0;
  const expectedCGPA = totalCreditsAttempted > 0 ? totalGradePoints / totalCreditsAttempted : 0;
  const expectedClassification = getAouClassification(expectedCGPA);

  return {
    currentCGPA: currentResult.cgpa,
    currentClassification,
    expectedSemesterGpa: hypotheticalSemesterGpa,
    expectedCGPA,
    expectedClassification,
    cgpaDifference: expectedCGPA - currentResult.cgpa,
    totalGradePointsAfter: totalGradePoints,
    totalCreditsAfter: totalCreditsAttempted,
  };
}

// ============================================================
// Grade Distribution for Analytics
// ============================================================

export interface GradeDistribution {
  letter: AouLetterGrade;
  count: number;
  percentage: number;
  gpaPoints: number;
}

export function getGradeDistribution(courses: Course[]): GradeDistribution[] {
  const distribution: Record<string, { count: number }> = {};
  
  for (const letter of LETTER_GRADES) {
    distribution[letter] = { count: 0 };
  }

  for (const course of courses) {
    if (course.status === "Completed" || course.status === "Failed") {
      let letterGrade: AouLetterGrade | undefined;
      
      if (course.aouNumericGrade !== undefined && course.aouNumericGrade !== null) {
        letterGrade = numericToLetterGrade(course.aouNumericGrade);
      } else if (course.aouLetterGrade) {
        letterGrade = course.aouLetterGrade;
      } else if (course.gpaValue !== undefined) {
        // Map old GPA values to AOU grades
        if (course.gpaValue >= 3.67) letterGrade = "A";
        else if (course.gpaValue >= 3.00) letterGrade = "B+";
        else if (course.gpaValue >= 2.50) letterGrade = "B";
        else if (course.gpaValue >= 2.00) letterGrade = "C+";
        else if (course.gpaValue >= 1.50) letterGrade = "C";
        else if (course.gpaValue >= 1.00) letterGrade = "D";
        else letterGrade = "Fail";
      }

      if (letterGrade && distribution[letterGrade]) {
        distribution[letterGrade].count++;
      }
    }
  }

  const total = Object.values(distribution).reduce((sum, d) => sum + d.count, 0);

  return LETTER_GRADES.map((letter) => ({
    letter,
    count: distribution[letter].count,
    percentage: total > 0 ? (distribution[letter].count / total) * 100 : 0,
    gpaPoints: letterToGpaPoints(letter),
  }));
}

/**
 * Get GPA data by semester for timeline charts.
 */
export interface GpaTimelinePoint {
  label: string;
  year: number;
  semester: number;
  semesterGpa: number;
  cumulativeGpa: number;
  earnedCredits: number;
}

export function getGpaTimeline(courses: Course[]): GpaTimelinePoint[] {
  const semesterGpas = getAllSemesterGpas(courses);
  const points: GpaTimelinePoint[] = [];
  let cumulativeGradePoints = 0;
  let cumulativeCredits = 0;

  for (const sem of semesterGpas) {
    // Calculate cumulative GPA up to this semester
    const semesterCourses = courses.filter(
      (c) => 
        (c.year < sem.year || (c.year === sem.year && c.semester <= sem.semester)) &&
        (c.status === "Completed" || c.status === "Failed") &&
        (c.aouNumericGrade !== undefined || c.aouLetterGrade || c.gpaValue !== undefined)
    );

    let semGradePoints = 0;
    let semCredits = 0;
    for (const c of semesterCourses) {
      let points = 0;
      if (c.aouNumericGrade !== undefined && c.aouNumericGrade !== null) {
        points = numericToGpaPoints(c.aouNumericGrade);
      } else if (c.aouLetterGrade) {
        points = letterToGpaPoints(c.aouLetterGrade);
      } else if (c.gpaValue !== undefined) {
        points = c.gpaValue;
      }
      semGradePoints += points * c.hours;
      semCredits += c.hours;
    }

    const cumGpa = semCredits > 0 ? semGradePoints / semCredits : 0;

    points.push({
      label: `Y${sem.year} S${sem.semester}`,
      year: sem.year,
      semester: sem.semester,
      semesterGpa: sem.semesterGpa,
      cumulativeGpa: cumGpa,
      earnedCredits: sem.earnedCredits,
    });
  }

  return points;
}

