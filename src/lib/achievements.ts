import { Achievement, Course } from "@/types/course";
import { ACHIEVEMENT_BADGES, AchievementCheckData } from "@/types/achievements";

export function getCoursesByPrefix(
  courses: Course[],
  prefix: string
): number {
  return courses.filter(
    (c) => c.code.startsWith(prefix) && c.status === "Completed"
  ).length;
}

export function checkAchievements(
  courses: Course[],
  currentGPA: number
): Achievement[] {
  const completedCourses = courses.filter((c) => c.status === "Completed");
  const registeredCourses = courses.filter((c) => c.status === "Registered");

  const completedHours = completedCourses.reduce((s, c) => s + c.hours, 0);
  const registeredHours = registeredCourses.reduce((s, c) => s + c.hours, 0);
  const totalHours = courses.reduce((s, c) => s + c.hours, 0);

  // Group completed courses by prefix for skill badges
  const coursesByPrefix: Record<string, number> = {};
  completedCourses.forEach((c) => {
    const prefix = c.code.replace(/[0-9]/g, "");
    coursesByPrefix[prefix] = (coursesByPrefix[prefix] || 0) + 1;
  });
  // Also check specific course codes
  completedCourses.forEach((c) => {
    coursesByPrefix[c.code] = 1;
  });

  // Count unique years and semesters completed
  const semesterSet = new Set(
    completedCourses.map((c) => `${c.year}-${c.semester}`)
  );
  const yearSet = new Set(completedCourses.map((c) => c.year));

  const checkData: AchievementCheckData = {
    completedCourses: completedCourses.length,
    completedHours,
    registeredCourses: registeredCourses.length,
    registeredHours,
    totalCourses: courses.length,
    totalHours,
    currentGPA,
    yearsCompleted: yearSet.size,
    semestersCompleted: semesterSet.size,
    coursesByPrefix,
    hasGraduationProjectA: completedCourses.some((c) => c.code === "TM471A"),
    hasGraduationProjectB: completedCourses.some((c) => c.code === "TM471B"),
  };

  return ACHIEVEMENT_BADGES.map((badge) => ({
    id: badge.id,
    title: badge.title,
    description: badge.description,
    icon: badge.icon,
    unlocked: badge.check(checkData),
  }));
}

export function checkNewAchievements(
  currentAchievements: Achievement[],
  courses: Course[],
  currentGPA: number
): Achievement[] {
  const fresh = checkAchievements(courses, currentGPA);
  return fresh.map((achievement) => {
    const existing = currentAchievements.find((a) => a.id === achievement.id);
    if (existing) {
      return {
        ...achievement,
        unlocked: existing.unlocked || achievement.unlocked,
        unlockedAt: existing.unlockedAt,
      };
    }
    return {
      ...achievement,
      unlockedAt: achievement.unlocked
        ? new Date().toISOString()
        : undefined,
    };
  });
}

export function getRecentlyUnlocked(
  old: Achievement[],
  current: Achievement[]
): Achievement[] {
  return current.filter((c) => {
    const oldA = old.find((o) => o.id === c.id);
    return c.unlocked && (!oldA || !oldA.unlocked);
  });
}

