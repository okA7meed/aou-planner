import {
  Course,
  GeneratedSemester,
  DifficultyLabel,
  RoadmapMode,
  SemesterGroup,
} from "@/types/course";
import {
  DIFFICULTY_VALUES as DIFF_VALUES,
  DIFFICULTY_THRESHOLDS,
  SEMESTER_NAMES,
} from "@/types/roadmap";

// Re-export constants for use by other modules
export const DIFFICULTY_VALUES = DIFF_VALUES;
export { DIFFICULTY_THRESHOLDS, SEMESTER_NAMES };

export function getDifficultyLabel(avgDifficulty: number): DifficultyLabel {
  if (avgDifficulty <= DIFFICULTY_THRESHOLDS.easy.max) return DIFFICULTY_THRESHOLDS.easy.label;
  if (avgDifficulty <= DIFFICULTY_THRESHOLDS.moderate.max) return DIFFICULTY_THRESHOLDS.moderate.label;
  if (avgDifficulty <= DIFFICULTY_THRESHOLDS.challenging.max) return DIFFICULTY_THRESHOLDS.challenging.label;
  return DIFFICULTY_THRESHOLDS.veryChallenging.label;
}

export function calculateDifficultyValue(course: Course): number {
  return DIFFICULTY_VALUES[course.difficulty] || 3;
}

export function calculateAverageDifficulty(courses: Course[]): number {
  if (courses.length === 0) return 0;
  const sum = courses.reduce((acc, c) => acc + calculateDifficultyValue(c), 0);
  return sum / courses.length;
}

export function getMissingPrerequisites(
  course: Course,
  completedCourses: Course[]
): string[] {
  if (!course.prerequisites || course.prerequisites.length === 0) return [];
  return course.prerequisites.filter((preq) => {
    const preqCourse = completedCourses.find((c) => c.code === preq);
    return !preqCourse || preqCourse.status !== "Completed";
  });
}

export function arePrerequisitesMet(
  course: Course,
  completedCourses: Course[]
): boolean {
  if (!course.prerequisites || course.prerequisites.length === 0) return true;
  return course.prerequisites.every((preq) => {
    const preqCourse = completedCourses.find((c) => c.code === preq);
    return preqCourse && preqCourse.status === "Completed";
  });
}

export function getAvailableCourses(
  courses: Course[],
  completedCourses: Course[],
  registeredCourses: Course[],
  failedCourses: Course[]
): Course[] {
  return courses.filter((course) => {
    // Skip completed & registered courses
    if (completedCourses.find((c) => c.code === course.code)) return false;
    // Include failed courses (available for retake)
    if (failedCourses.find((c) => c.code === course.code)) return true;
    // Include not started courses
    if (course.status === "Not Started" || course.status === "Dropped" || course.status === "Withdrawn") {
      return arePrerequisitesMet(course, completedCourses);
    }
    return false;
  });
}

export function generateSemesters(
  mode: RoadmapMode,
  allCourses: Course[],
  completedCourses: Course[],
  registeredCourses: Course[],
  failedCourses: Course[],
  maxCredits: number,
  includeSummer: boolean,
  currentYear: number,
  currentSemester: number
): GeneratedSemester[] {
  const semesters: GeneratedSemester[] = [];

  // Determine available courses
  let available = getAvailableCourses(
    allCourses,
    completedCourses,
    registeredCourses,
    failedCourses
  );

  // Sort available courses based on mode
  available = sortCoursesByMode(available, mode);

  let year = currentYear;
  let sem = currentSemester;
  const usedCodes = new Set<string>();

  // Add registered courses to the first semester
  const registeredCodes = new Set(registeredCourses.map((c) => c.code));
  const firstSemesterCourses = [...registeredCourses];
  registeredCodes.forEach((code) => usedCodes.add(code));

  // Filter out already used courses
  available = available.filter((c) => !usedCodes.has(c.code));

  // Fill remaining slots in first semester
  const remainingSlots = maxCredits - firstSemesterCourses.reduce((s, c) => s + c.hours, 0);
  if (remainingSlots > 0) {
    const fillCourses = pickCoursesForSemester(
      available,
      remainingSlots,
      mode,
      completedCourses,
      usedCodes
    );
    firstSemesterCourses.push(...fillCourses);
    fillCourses.forEach((c) => usedCodes.add(c.code));
  }

  if (firstSemesterCourses.length > 0) {
    const avgDiff = calculateAverageDifficulty(firstSemesterCourses);
    const totalHrs = firstSemesterCourses.reduce((s, c) => s + c.hours, 0);
    semesters.push({
      id: `sem-${year}-${sem}`,
      name: `Year ${year} - ${SEMESTER_NAMES[sem] || `Semester ${sem}`}`,
      year,
      semester: sem,
      courses: firstSemesterCourses,
      totalHours: totalHrs,
      averageDifficulty: avgDiff,
      difficultyLabel: getDifficultyLabel(avgDiff),
      completionPercentage: 0,
      warnings: getWarnings(firstSemesterCourses, completedCourses, maxCredits),
    });
  }

  // Generate future semesters
  let safetyCounter = 0;
  while (available.filter((c) => !usedCodes.has(c.code)).length > 0 && safetyCounter < 20) {
    safetyCounter++;

    // Move to next semester
    if (sem === 1) {
      sem = 2;
    } else if (sem === 2) {
      if (includeSummer) {
        sem = 3;
      } else {
        sem = 1;
        year++;
      }
    } else if (sem === 3) {
      sem = 1;
      year++;
    }

    const remaining = available.filter((c) => !usedCodes.has(c.code));
    const creditsLimit = mode === "graduate-fast" ? maxCredits : Math.min(maxCredits, 18);

    // Determine target credits based on mode
    let targetCredits: number;
    if (mode === "graduate-fast") {
      targetCredits = creditsLimit;
    } else if (mode === "high-gpa") {
      targetCredits = Math.min(16, creditsLimit);
    } else {
      targetCredits = Math.min(
        Math.max(16, Math.min(20, creditsLimit)),
        creditsLimit
      );
    }

    const picked = pickCoursesForSemester(
      remaining,
      targetCredits,
      mode,
      completedCourses,
      usedCodes
    );

    if (picked.length === 0) break;

    picked.forEach((c) => usedCodes.add(c.code));
    const avgDiff = calculateAverageDifficulty(picked);
    const totalHrs = picked.reduce((s, c) => s + c.hours, 0);

    semesters.push({
      id: `sem-${year}-${sem}`,
      name: `Year ${year} - ${SEMESTER_NAMES[sem] || `Semester ${sem}`}`,
      year,
      semester: sem,
      courses: picked,
      totalHours: totalHrs,
      averageDifficulty: avgDiff,
      difficultyLabel: getDifficultyLabel(avgDiff),
      completionPercentage: 0,
      warnings: getWarnings(picked, completedCourses, maxCredits),
    });
  }

  return semesters;
}

function pickCoursesForSemester(
  available: Course[],
  targetCredits: number,
  mode: RoadmapMode,
  completedCourses: Course[],
  usedCodes: Set<string>
): Course[] {
  const picked: Course[] = [];
  let currentCredits = 0;
  const remaining = available.filter((c) => !usedCodes.has(c.code));

  // First pass: pick required courses with satisfied prerequisites
  const sorted = sortCoursesByMode(remaining, mode);

  for (const course of sorted) {
    if (usedCodes.has(course.code)) continue;
    if (!arePrerequisitesMet(course, completedCourses)) continue;

    // Check if adding this course exceeds the target
    if (currentCredits + course.hours > targetCredits && picked.length > 0) {
      // For graduate-fast mode, try to fit as many credits as possible
      if (mode === "graduate-fast") {
        continue; // Skip this course, try next
      }
      break;
    }

    picked.push(course);
    currentCredits += course.hours;

    if (currentCredits >= targetCredits) break;
  }

  return picked;
}

function sortCoursesByMode(courses: Course[], mode: RoadmapMode): Course[] {
  const sorted = [...courses];

  switch (mode) {
    case "graduate-fast":
      // Sort by: most prerequisites needed first, then by credit hours (high to low)
      sorted.sort((a, b) => {
        const prereqDiff = b.prerequisites.length - a.prerequisites.length;
        if (prereqDiff !== 0) return prereqDiff;
        return b.hours - a.hours;
      });
      break;

    case "high-gpa":
      // Sort by: easiest courses first, then lower credit hours
      sorted.sort((a, b) => {
        const diffA = calculateDifficultyValue(a);
        const diffB = calculateDifficultyValue(b);
        if (diffA !== diffB) return diffA - diffB;
        return a.hours - b.hours;
      });
      break;

    case "balanced":
    default:
      // Sort by: prerequisites (most first), then alternate difficulty
      sorted.sort((a, b) => {
        const prereqDiff = b.prerequisites.length - a.prerequisites.length;
        if (prereqDiff !== 0) return prereqDiff;
        // Mix difficulties
        const mixScore = (c: Course) =>
          calculateDifficultyValue(c) % 2 === 0 ? 0 : 1;
        return mixScore(a) - mixScore(b);
      });
      break;
  }

  return sorted;
}

function getWarnings(
  courses: Course[],
  completedCourses: Course[],
  maxCredits: number
): string[] {
  const warnings: string[] = [];
  const totalHours = courses.reduce((s, c) => s + c.hours, 0);

  if (totalHours > maxCredits) {
    warnings.push(`Exceeds maximum credit limit of ${maxCredits} hours`);
  }

  // Check for very hard courses combination
  const hardCourses = courses.filter(
    (c) => calculateDifficultyValue(c) >= 4
  );
  if (hardCourses.length > 2) {
    warnings.push(
      `Contains ${hardCourses.length} difficult courses, may impact GPA`
    );
  }

  // Check if graduation project ordering is correct
  const hasProjectA = courses.find((c) => c.code === "TM471A");
  const hasProjectB = courses.find((c) => c.code === "TM471B");
  if (hasProjectB && !hasProjectA) {
    warnings.push("Graduation Project B requires Project A");
  }

  return warnings;
}

export function calculateCompletionPercentage(
  semester: GeneratedSemester,
  completedCourses: Course[]
): number {
  if (semester.courses.length === 0) return 0;
  const completedInSemester = semester.courses.filter((c) =>
    completedCourses.find((cc) => cc.code === c.code)
  ).length;
  return Math.round((completedInSemester / semester.courses.length) * 100);
}

export function estimateGraduation(
  semesters: GeneratedSemester[],
  allCourses: Course[],
  completedCourses: Course[]
): {
  totalSemesters: number;
  totalYears: number;
  estimatedYear: number;
  estimatedSemester: string;
  totalCredits: number;
  overallDifficulty: number;
  overallDifficultyLabel: DifficultyLabel;
} {
  const remainingCourses = allCourses.filter(
    (c) => !completedCourses.find((cc) => cc.code === c.code)
  );
  const totalCredits = remainingCourses.reduce((s, c) => s + c.hours, 0);
  const allCourseDiffs = semesters.flatMap((s) => s.courses);
  const overallDifficulty = calculateAverageDifficulty(allCourseDiffs);
  const lastSem = semesters[semesters.length - 1];

  return {
    totalSemesters: semesters.length,
    totalYears: lastSem ? lastSem.year - semesters[0]?.year + 1 : 0,
    estimatedYear: lastSem?.year || 0,
    estimatedSemester: lastSem ? SEMESTER_NAMES[lastSem.semester] || `Semester ${lastSem.semester}` : "",
    totalCredits,
    overallDifficulty,
    overallDifficultyLabel: getDifficultyLabel(overallDifficulty),
  };
}

export function validateSemesterPlan(
  semesters: GeneratedSemester[],
  allCourses: Course[],
  maxCredits: number
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check each semester
  semesters.forEach((sem) => {
    if (sem.totalHours > maxCredits) {
      errors.push(
        `${sem.name}: ${sem.totalHours} hours exceeds limit of ${maxCredits}`
      );
    }
  });

  // Check prerequisite chains across semesters
  const completedCodes = new Set<string>();
  allCourses
    .filter((c) => c.status === "Completed")
    .forEach((c) => completedCodes.add(c.code));

  for (const sem of semesters) {
    for (const course of sem.courses) {
      if (course.prerequisites.length > 0) {
        const missing = course.prerequisites.filter(
          (p) => !completedCodes.has(p)
        );
        if (missing.length > 0) {
          errors.push(
            `${sem.name} - ${course.code}: Missing prerequisites: ${missing.join(", ")}`
          );
        }
      }
      completedCodes.add(course.code);
    }
  }

  // Check graduation project ordering
  let foundA = false;
  for (const sem of semesters) {
    if (sem.courses.find((c) => c.code === "TM471A")) foundA = true;
    if (sem.courses.find((c) => c.code === "TM471B") && !foundA) {
      errors.push(
        `${sem.name}: Graduation Project B (TM471B) requires Project A (TM471A) to be completed first`
      );
    }
  }

  // Check for locked courses (courses with prereqs not met)
  const allCompleted = new Set(
    allCourses
      .filter((c) => c.status === "Completed")
      .map((c) => c.code)
  );

  for (const sem of semesters) {
    for (const course of sem.courses) {
      const prereqsMet = course.prerequisites.every((p) => allCompleted.has(p));
      if (!prereqsMet && sem.courses.length > 0) {
        // Warnings about prerequisites not yet completed but being taken same semester
        const missingLocal = course.prerequisites.filter(
          (p) =>
            !allCompleted.has(p) &&
            !sem.courses.find((c) => c.code === p)
        );
        if (missingLocal.length > 0) {
          errors.push(
            `${sem.name} - ${course.code}: Prerequisites ${missingLocal.join(", ")} not completed`
          );
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function shouldRetakeCourse(course: Course): boolean {
  return course.status === "Failed";
}

export function calculateGPAValue(grade: string): number {
  // Use AOU GPA scale
  const gradeMap: Record<string, number> = {
    A: 4.0,
    "B+": 3.5,
    B: 3.0,
    "C+": 2.5,
    C: 2.0,
    D: 1.5,
    Fail: 0.0,
    F: 0.0,
  };
  return gradeMap[grade] ?? 0;
}

/**
 * Convert AOU numeric grade to GPA value.
 */
export function aouNumericToGpaValue(numeric: number): number {
  if (numeric >= 90) return 4.0;
  if (numeric >= 82) return 3.5;
  if (numeric >= 74) return 3.0;
  if (numeric >= 66) return 2.5;
  if (numeric >= 58) return 2.0;
  if (numeric >= 50) return 1.5;
  return 0.0;
}

/**
 * Get AOU letter grade from numeric grade.
 */
export function aouNumericToLetter(numeric: number): string {
  if (numeric >= 90) return "A";
  if (numeric >= 82) return "B+";
  if (numeric >= 74) return "B";
  if (numeric >= 66) return "C+";
  if (numeric >= 58) return "C";
  if (numeric >= 50) return "D";
  return "Fail";
}

export function calculateGPA(
  courses: Course[],
  completedCodes?: Set<string>
): { gpa: number; totalGradePoints: number; totalCredits: number } {
  let totalGradePoints = 0;
  let totalCredits = 0;

  courses.forEach((course) => {
    if (course.status === "Completed") {
      const gradeValue = course.gpaValue ?? 3.0;
      totalGradePoints += gradeValue * course.hours;
      totalCredits += course.hours;
    }
  });

  return {
    gpa: totalCredits > 0 ? totalGradePoints / totalCredits : 0,
    totalGradePoints,
    totalCredits,
  };
}

export function calculateWhatIfGPA(
  currentCourses: Course[],
  newGrade: string,
  newCourseHours: number,
  newCredits: number
): { newGPA: number; totalGradePoints: number; totalCredits: number } {
  const { gpa, totalGradePoints, totalCredits } = calculateGPA(currentCourses);
  const newGradePoints = calculateGPAValue(newGrade) * newCourseHours;

  const newTotal = totalGradePoints + newGradePoints;
  const newCreditsTotal = totalCredits + newCredits;

  return {
    newGPA: newCreditsTotal > 0 ? newTotal / newCreditsTotal : 0,
    totalGradePoints: newTotal,
    totalCredits: newCreditsTotal,
  };
}

export const DIFFICULTY_COLORS: Record<string, string> = {
  "🟢 Easy": "bg-emerald-500",
  "🟡 Moderate": "bg-amber-500",
  "🟠 Challenging": "bg-orange-500",
  "🔴 Very Challenging": "bg-red-500",
};

