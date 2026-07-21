export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "milestone" | "skill" | "special";
  check: (stats: AchievementCheckData) => boolean;
}

export interface AchievementCheckData {
  completedCourses: number;
  completedHours: number;
  registeredCourses: number;
  registeredHours: number;
  totalCourses: number;
  totalHours: number;
  currentGPA: number;
  yearsCompleted: number;
  semestersCompleted: number;
  coursesByPrefix: Record<string, number>;
  hasGraduationProjectA: boolean;
  hasGraduationProjectB: boolean;
}

export const ACHIEVEMENT_BADGES: BadgeDefinition[] = [
  {
    id: "first-semester",
    title: "🎉 First Semester",
    description: "Complete your first semester",
    icon: "🎉",
    category: "milestone",
    check: (stats) => stats.semestersCompleted >= 1,
  },
  {
    id: "thirty-credits",
    title: "📚 30 Credits",
    description: "Complete 30 credit hours",
    icon: "📚",
    category: "milestone",
    check: (stats) => stats.completedHours >= 30,
  },
  {
    id: "sixty-credits",
    title: "📚 60 Credits",
    description: "Complete 60 credit hours",
    icon: "📚",
    category: "milestone",
    check: (stats) => stats.completedHours >= 60,
  },
  {
    id: "programming-master",
    title: "💻 Programming Master",
    description: "Complete all programming courses (M110, TM105, M251)",
    icon: "💻",
    category: "skill",
    check: (stats) =>
      (stats.coursesByPrefix["M110"] || 0) >= 1 &&
      (stats.coursesByPrefix["TM105"] || 0) >= 1 &&
      (stats.coursesByPrefix["M251"] || 0) >= 1,
  },
  {
    id: "web-developer",
    title: "🌐 Web Developer",
    description: "Complete Web Technologies (TT284)",
    icon: "🌐",
    category: "skill",
    check: (stats) => (stats.coursesByPrefix["TT284"] || 0) >= 1,
  },
  {
    id: "ai-explorer",
    title: "🤖 AI Explorer",
    description: "Complete Machine Learning and AI (TM358)",
    icon: "🤖",
    category: "skill",
    check: (stats) => (stats.coursesByPrefix["TM358"] || 0) >= 1,
  },
  {
    id: "graduation-ready",
    title: "🎓 Graduation Ready",
    description: "Complete all courses and be ready to graduate",
    icon: "🎓",
    category: "milestone",
    check: (stats) =>
      stats.completedCourses >= stats.totalCourses ||
      (stats.hasGraduationProjectA && stats.hasGraduationProjectB),
  },
  {
    id: "high-achiever",
    title: "⭐ High Achiever",
    description: "Achieve a GPA of 3.5 or higher",
    icon: "⭐",
    category: "special",
    check: (stats) => stats.currentGPA >= 3.5,
  },
  {
    id: "halfway-there",
    title: "🏃 Halfway There",
    description: "Complete 50% of your degree",
    icon: "🏃",
    category: "milestone",
    check: (stats) =>
      stats.totalCourses > 0 && stats.completedCourses / stats.totalCourses >= 0.5,
  },
  {
    id: "persistence",
    title: "💪 Persistence",
    description: "Retake and pass a failed course",
    icon: "💪",
    category: "special",
    check: () => false, // Checked dynamically based on retake events
  },
];

