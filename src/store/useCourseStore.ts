"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Course,
  DashboardStats,
  SemesterGroup,
  GeneratedSemester,
  Achievement,
  RoadmapMode,
  GPAInfo,
} from "@/types/course";
import { defaultCourses } from "@/lib/courseData";
import {
  generateSemesters,
  estimateGraduation,
  arePrerequisitesMet,
  getMissingPrerequisites,
  calculateGPA,
  calculateWhatIfGPA,
  validateSemesterPlan,
  shouldRetakeCourse,
} from "@/lib/roadmapEngine";
import {
  calculateAouGpa,
  getAouClassification,
  getAllSemesterGpas,
  calculateSemesterGpa,
  getSemesterGpaExtremes,
  calculateRemainingCredits,
  calculateGraduationProgress,
  calculateExpectedGpa,
  getGradeDistribution,
  getGpaTimeline,
  AouGpaResult,
} from "@/lib/aouGpaEngine";
import {
  checkNewAchievements,
  getRecentlyUnlocked,
} from "@/lib/achievements";
import { toast } from "sonner";

const STORAGE_KEY = "aou-planner-courses";
const ROADMAP_KEY = "aou-planner-roadmap";

// --- Load/Save helpers ---

function loadCourses(): Course[] {
  if (typeof window === "undefined") return defaultCourses;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Failed to load courses from localStorage", e);
  }
  return defaultCourses;
}

function saveCourses(courses: Course[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch (e) {
      console.error("Failed to save courses to localStorage", e);
    }
  }
}

interface RoadmapData {
  mode: RoadmapMode;
  maxCredits: number;
  includeSummer: boolean;
  currentGPA: number;
  targetGPA: number;
  semesters: GeneratedSemester[];
  achievements: Achievement[];
}

function loadRoadmap(): RoadmapData {
  if (typeof window === "undefined") {
    return {
      mode: "balanced",
      maxCredits: 18,
      includeSummer: false,
      currentGPA: 0,
      targetGPA: 3.0,
      semesters: [],
      achievements: [],
    };
  }
  try {
    const stored = localStorage.getItem(ROADMAP_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Failed to load roadmap from localStorage", e);
  }
  return {
    mode: "balanced",
    maxCredits: 18,
    includeSummer: false,
    currentGPA: 0,
    targetGPA: 3.0,
    semesters: [],
    achievements: [],
  };
}

function saveRoadmap(data: RoadmapData) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ROADMAP_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save roadmap to localStorage", e);
    }
  }
}

// --- Prerequisite helpers ---

function isPrerequisiteCompleted(course: Course, allCourses: Course[]): boolean {
  if (!course.prerequisites || course.prerequisites.length === 0) return true;
  return course.prerequisites.every((preq) => {
    const preqCourse = allCourses.find((c) => c.code === preq);
    return preqCourse && preqCourse.status === "Completed";
  });
}

function getMissingPrereqs(course: Course, allCourses: Course[]): string[] {
  if (!course.prerequisites || course.prerequisites.length === 0) return [];
  return course.prerequisites.filter((preq) => {
    const preqCourse = allCourses.find((c) => c.code === preq);
    return !preqCourse || preqCourse.status !== "Completed";
  });
}

// --- Current semester determination ---
function getCurrentAcademicYear(): number {
  const now = new Date();
  const month = now.getMonth();
  // Academic year typically starts in September (month 8)
  return month >= 8 ? now.getFullYear() : now.getFullYear() - 1;
}

function getCurrentSemester(): number {
  const month = new Date().getMonth();
  if (month >= 8 || month <= 1) return 1; // Fall (Sep-Feb)
  if (month >= 2 && month <= 5) return 2; // Spring (Mar-Jun)
  return 3; // Summer (Jul-Aug)
}

export function useCourseStore() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [roadmapMode, setRoadmapMode] = useState<RoadmapMode>("balanced");
  const [maxCredits, setMaxCredits] = useState(18);
  const [includeSummer, setIncludeSummer] = useState(false);
  const [currentGPA, setCurrentGPA] = useState(0);
  const [targetGPA, setTargetGPA] = useState(3.0);
  const [generatedSemesters, setGeneratedSemesters] = useState<GeneratedSemester[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  // --- Initial load ---
  useEffect(() => {
    const data = loadCourses();
    setCourses(data);
    const roadmap = loadRoadmap();
    setRoadmapMode(roadmap.mode);
    setMaxCredits(roadmap.maxCredits);
    setIncludeSummer(roadmap.includeSummer);
    setCurrentGPA(roadmap.currentGPA);
    setTargetGPA(roadmap.targetGPA);
    setGeneratedSemesters(roadmap.semesters);
    setAchievements(roadmap.achievements);
    setLoaded(true);
  }, []);

  // --- Persist courses ---
  useEffect(() => {
    if (loaded) {
      saveCourses(courses);
      // Check achievements when courses change
      const computedGPA = computeGPA();
      const newAchievements = checkNewAchievements(achievements, courses, computedGPA);
      const unlocked = getRecentlyUnlocked(achievements, newAchievements);
      if (unlocked.length > 0) {
        unlocked.forEach((a) => {
          toast.success(`🏆 Achievement Unlocked: ${a.title}`, {
            description: a.description,
          });
        });
      }
      setAchievements(newAchievements);
    }
  }, [courses, loaded]);

  // --- Persist roadmap state ---
  useEffect(() => {
    if (loaded && generatedSemesters.length > 0) {
      saveRoadmap({
        mode: roadmapMode,
        maxCredits,
        includeSummer,
        currentGPA,
        targetGPA,
        semesters: generatedSemesters,
        achievements,
      });
    }
  }, [roadmapMode, maxCredits, includeSummer, currentGPA, targetGPA, generatedSemesters, achievements, loaded]);

  // --- AOU GPA Calculation ---
  const computeGPA = useCallback((): number => {
    const { cgpa } = calculateAouGpa(courses);
    return parseFloat(cgpa.toFixed(2));
  }, [courses]);

  const getAouGpaResult = useCallback((): AouGpaResult => {
    return calculateAouGpa(courses);
  }, [courses]);

  const getGPAInfo = useCallback((): GPAInfo => {
    const { cgpa, totalGradePoints, totalCreditsAttempted } = calculateAouGpa(courses);
    const remainingHours = courses
      .filter((c) => c.status !== "Completed" && c.status !== "Failed")
      .reduce((s, c) => s + c.hours, 0);
    const maxPossibleGPA =
      totalCreditsAttempted + remainingHours > 0
        ? (totalGradePoints + remainingHours * 4.0) / (totalCreditsAttempted + remainingHours)
        : 0;

    return {
      currentGPA: cgpa,
      expectedGPA: targetGPA,
      totalGradePoints,
      totalCreditsAttempted,
      maxPossibleGPA: parseFloat(maxPossibleGPA.toFixed(2)),
    };
  }, [courses, targetGPA]);

  const rebuildRoadmapForCourses = useCallback(
    (nextCourses: Course[]) => {
      const completed = nextCourses.filter((c) => c.status === "Completed");
      const registered = nextCourses.filter((c) => c.status === "Registered");
      const failed = nextCourses.filter((c) => c.status === "Failed");
      const currentYear = getCurrentAcademicYear();
      const currentSem = getCurrentSemester();

      const semesters = generateSemesters(
        roadmapMode,
        nextCourses,
        completed,
        registered,
        failed,
        maxCredits,
        includeSummer,
        currentYear,
        currentSem
      );

      const { cgpa } = calculateAouGpa(nextCourses);
      const nextCurrentGPA = parseFloat(cgpa.toFixed(2));

      setGeneratedSemesters(semesters);
      setCurrentGPA(nextCurrentGPA);

      saveRoadmap({
        mode: roadmapMode,
        maxCredits,
        includeSummer,
        currentGPA: nextCurrentGPA,
        targetGPA,
        semesters,
        achievements,
      });

      return nextCurrentGPA;
    },
    [roadmapMode, maxCredits, includeSummer, targetGPA, achievements]
  );

  const applyCourseChanges = useCallback(
    (updater: (prev: Course[]) => Course[]) => {
      setCourses((prev) => {
        const next = updater(prev);
        saveCourses(next);
        rebuildRoadmapForCourses(next);
        return next;
      });
    },
    [rebuildRoadmapForCourses]
  );

  // --- Course updates ---
  const updateCourse = useCallback(
    (code: string, updates: Partial<Course>) => {
      applyCourseChanges((prev) =>
        prev.map((c) => (c.code === code ? { ...c, ...updates } : c))
      );
    },
    [applyCourseChanges]
  );

  const addCourse = useCallback(
    (course: Course) => {
      applyCourseChanges((prev) => {
        const normalizedCode = course.code.trim().toUpperCase();
        const exists = prev.some(
          (c) => c.code.toLowerCase() === normalizedCode.toLowerCase()
        );

        if (exists) {
          toast.error(`${normalizedCode} already exists`);
          return prev;
        }

        return [...prev, { ...course, code: normalizedCode }];
      });
    },
    [applyCourseChanges]
  );

  const deleteCourse = useCallback(
    (code: string) => {
      applyCourseChanges((prev) => prev.filter((c) => c.code !== code));
    },
    [applyCourseChanges]
  );

  const replaceCourse = useCallback(
    (code: string, replacement: Course) => {
      applyCourseChanges((prev) => {
        const normalizedCode = replacement.code.trim().toUpperCase();
        const hasDuplicate = prev.some(
          (c) => c.code.toLowerCase() === normalizedCode.toLowerCase() && c.code !== code
        );

        if (hasDuplicate) {
          toast.error(`${normalizedCode} already exists`);
          return prev;
        }

        return [...prev.filter((c) => c.code !== code), { ...replacement, code: normalizedCode }];
      });
    },
    [applyCourseChanges]
  );

  // --- Roadmap Generation ---
  const generateRoadmap = useCallback(() => {
    const completed = courses.filter((c) => c.status === "Completed");
    const registered = courses.filter((c) => c.status === "Registered");
    const failed = courses.filter((c) => c.status === "Failed");
    const currentYear = getCurrentAcademicYear();
    const currentSem = getCurrentSemester();

    const semesters = generateSemesters(
      roadmapMode,
      courses,
      completed,
      registered,
      failed,
      maxCredits,
      includeSummer,
      currentYear,
      currentSem
    );

    setGeneratedSemesters(semesters);

    // Recalculate GPA
    const { gpa } = calculateGPA(courses);
    setCurrentGPA(parseFloat(gpa.toFixed(2)));

    // Update achievements
    const gpaVal = computeGPA();
    const newAchievements = checkNewAchievements(achievements, courses, gpaVal);
    setAchievements(newAchievements);

    // Save
    saveRoadmap({
      mode: roadmapMode,
      maxCredits,
      includeSummer,
      currentGPA,
      targetGPA,
      semesters,
      achievements: newAchievements,
    });

    return semesters;
  }, [
    courses,
    roadmapMode,
    maxCredits,
    includeSummer,
    currentGPA,
    targetGPA,
    achievements,
    computeGPA,
  ]);

  const resetCourses = useCallback(() => {
    setCourses(defaultCourses);
    setGeneratedSemesters([]);
    setCurrentGPA(0);
    setAchievements([]);
    localStorage.removeItem(ROADMAP_KEY);
  }, []);

  const importCourses = useCallback((data: Course[]) => {
    setCourses(data);
    setGeneratedSemesters([]);
  }, []);

  const exportCourses = useCallback((): Course[] => {
    return courses;
  }, [courses]);

  // --- Stats ---
  const getStats = useCallback((): DashboardStats => {
    const completed = courses.filter((c) => c.status === "Completed");
    const registered = courses.filter((c) => c.status === "Registered");
    const notStarted = courses.filter(
      (c) =>
        c.status === "Not Started" ||
        c.status === "Dropped" ||
        c.status === "Withdrawn"
    );

    const completedHours = completed.reduce((sum, c) => sum + c.hours, 0);
    const registeredHours = registered.reduce((sum, c) => sum + c.hours, 0);
    const remainingHours = notStarted.reduce((sum, c) => sum + c.hours, 0);
    const totalHours = courses.reduce((sum, c) => sum + c.hours, 0);

    return {
      completedHours,
      registeredHours,
      remainingHours,
      totalHours,
      completedCourses: completed.length,
      registeredCourses: registered.length,
      remainingCourses: notStarted.length,
      totalCourses: courses.length,
      progressPercentage:
        totalHours > 0
          ? Math.round(((completedHours + registeredHours) / totalHours) * 100)
          : 0,
    };
  }, [courses]);

  const getSemesters = useCallback((): SemesterGroup[] => {
    const groups: Record<string, Course[]> = {};

    courses.forEach((course) => {
      const key = `${course.year}-${course.semester}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(course);
    });

    return Object.entries(groups)
      .map(([key, courseList]) => {
        const [year, semester] = key.split("-").map(Number);
        return {
          year,
          semester,
          courses: courseList,
          totalHours: courseList.reduce((sum, c) => sum + c.hours, 0),
        };
      })
      .sort((a, b) => a.year - b.year || a.semester - b.semester);
  }, [courses]);

  // --- Prerequisite checks ---
  const checkPrerequisites = useCallback(
    (course: Course) => {
      const prereqsCompleted = isPrerequisiteCompleted(course, courses);
      const missing = getMissingPrereqs(course, courses);
      return {
        ready: prereqsCompleted,
        missing,
      };
    },
    [courses]
  );

  const getCourseStatus = useCallback(
    (course: Course): "completed" | "registered" | "locked" | "available" => {
      if (course.status === "Completed") return "completed";
      if (course.status === "Registered") return "registered";
      if (course.status === "Failed") return "available"; // Failed courses are available for retake
      const prereqCheck = checkPrerequisites(course);
      if (!prereqCheck.ready) return "locked";
      return "available";
    },
    [checkPrerequisites]
  );

  // --- Semester validation ---
  const validateCurrentPlan = useCallback(() => {
    const result = validateSemesterPlan(generatedSemesters, courses, maxCredits);
    return result;
  }, [generatedSemesters, courses, maxCredits]);

  // --- What-If GPA ---
  const whatIfGPA = useCallback(
    (newGrade: string, courseCode: string) => {
      const course = courses.find((c) => c.code === courseCode);
      if (!course) return null;

      const completedCourses = courses.map((c) => ({
        ...c,
        gpaValue: c.gpaValue ?? 3.0,
      }));
      const result = calculateWhatIfGPA(
        completedCourses,
        newGrade,
        course.hours,
        course.hours
      );
      return result;
    },
    [courses]
  );

  // --- Graduation prediction ---
  const getGraduationPrediction = useCallback(() => {
    if (generatedSemesters.length === 0) {
      return null;
    }
    return estimateGraduation(generatedSemesters, courses, courses.filter((c) => c.status === "Completed"));
  }, [generatedSemesters, courses]);

  // --- Get hardest remaining course ---
  const getHardestRemainingCourse = useCallback((): Course | null => {
    const remaining = courses.filter(
      (c) =>
        c.status !== "Completed" &&
        c.status !== "Dropped" &&
        c.status !== "Withdrawn"
    );
    if (remaining.length === 0) return null;

    const diffOrder: Record<string, number> = {
      Easy: 1,
      Normal: 2,
      Medium: 3,
      Hard: 4,
      "Very Hard": 5,
    };

    return remaining.reduce((a, b) =>
      (diffOrder[a.difficulty] || 0) > (diffOrder[b.difficulty] || 0) ? a : b
    );
  }, [courses]);

  return {
    // State
    courses,
    loaded,
    roadmapMode,
    maxCredits,
    includeSummer,
    currentGPA: currentGPA,
    targetGPA,
    generatedSemesters,
    achievements,

    // Course actions
    setCourses,
    updateCourse,
    addCourse,
    deleteCourse,
    replaceCourse,
    resetCourses,
    importCourses,
    exportCourses,

    // Roadmap settings
    setRoadmapMode,
    setMaxCredits,
    setIncludeSummer,
    setCurrentGPA,
    setTargetGPA,
    generateRoadmap,
    setGeneratedSemesters,

    // Stats & queries
    getStats,
    getSemesters,
    checkPrerequisites,
    getCourseStatus,
    computeGPA,
    getGPAInfo,
    getAouGpaResult,
    getGraduationPrediction,

    // Validation
    validateCurrentPlan,

    // What-If GPA
    whatIfGPA,

    // Helpers
    getHardestRemainingCourse,
    achievementsList: achievements,
  };
}

