import {
  Course,
  GeneratedSemester,
  RoadmapMode,
  GPAInfo,
} from "@/types/course";
import {
  calculateGPA,
  calculateDifficultyValue,
  arePrerequisitesMet,
  getMissingPrerequisites,
  getAvailableCourses,
  getDifficultyLabel,
  calculateAverageDifficulty,
  DIFFICULTY_VALUES,
} from "./roadmapEngine";

export interface AIResponse {
  message: string;
  suggestions?: string[];
  data?: Record<string, unknown>;
}

interface AIContext {
  courses: Course[];
  semesters: GeneratedSemester[];
  mode: RoadmapMode;
  currentGPA: number;
  maxCredits: number;
  completedCodes: string[];
  registeredCodes: string[];
  failedCodes: string[];
  allCompleted: Course[];
  allRegistered: Course[];
  allFailed: Course[];
}

function buildContext(courses: Course[], semesters: GeneratedSemester[], mode: RoadmapMode, currentGPA: number, maxCredits: number): AIContext {
  const allCompleted = courses.filter((c) => c.status === "Completed");
  const allRegistered = courses.filter((c) => c.status === "Registered");
  const allFailed = courses.filter((c) => c.status === "Failed");

  return {
    courses,
    semesters,
    mode,
    currentGPA,
    maxCredits,
    completedCodes: allCompleted.map((c) => c.code),
    registeredCodes: allRegistered.map((c) => c.code),
    failedCodes: allFailed.map((c) => c.code),
    allCompleted,
    allRegistered,
    allFailed,
  };
}

function getAvailableForNext(ctx: AIContext): Course[] {
  return getAvailableCourses(
    ctx.courses,
    ctx.allCompleted,
    ctx.allRegistered,
    ctx.allFailed
  );
}

export function processAIQuery(
  query: string,
  courses: Course[],
  semesters: GeneratedSemester[],
  mode: RoadmapMode,
  currentGPA: number,
  maxCredits: number
): AIResponse {
  const ctx = buildContext(courses, semesters, mode, currentGPA, maxCredits);
  const q = query.toLowerCase().trim();
  const isArabic = /[\u0600-\u06FF]/.test(query);

  // What should I register next semester?
  if (
    q.includes("register next") ||
    q.includes("next semester") ||
    q.includes("what should i take") ||
    q.includes("recommend") ||
    q.includes("suggest")
  ) {
    return handleNextSemesterRecommendation(ctx);
  }

  // Why is this course locked?
  if (
    q.includes("why") &&
    (q.includes("locked") || q.includes("cannot") || q.includes("can't"))
  ) {
    return handleWhyLocked(ctx, query);
  }

  // Which course is the hardest?
  if (
    q.includes("hardest") ||
    q.includes("most difficult") ||
    q.includes("toughest") ||
    (q.includes("hard") && q.includes("course"))
  ) {
    return handleHardestCourse(ctx);
  }

  // How many credits left?
  if (
    q.includes("credits") &&
    (q.includes("left") || q.includes("remaining") || q.includes("remain"))
  ) {
    return handleCreditsLeft(ctx);
  }

  // Can I graduate in X semesters?
  if (
    (q.includes("graduate") || q.includes("graduation")) &&
    (q.includes("semester") || q.includes("year"))
  ) {
    return handleGraduationTimeline(ctx, query);
  }

  // Fastest graduation plan
  if (
    q.includes("fastest") ||
    q.includes("fast graduation") ||
    q.includes("graduate fast") ||
    q.includes("shortest")
  ) {
    return handleFastestPlan(ctx);
  }

  // Highest GPA plan
  if (
    q.includes("highest gpa") ||
    q.includes("high gpa") ||
    q.includes("best gpa") ||
    q.includes("gpa plan")
  ) {
    return handleHighGPAAdvice(ctx);
  }

  // Explain prerequisites
  if (
    q.includes("prerequisite") ||
    q.includes("pre-requisite") ||
    q.includes("pre requisite") ||
    (q.includes("required") && q.includes("course"))
  ) {
    return handleExplainPrerequisites(ctx, query);
  }

  // GPA related
  if (
    q.includes("gpa") ||
    q.includes("grade point")
  ) {
    return handleGPAQuery(ctx);
  }

  // Summary / overview
  if (
    q.includes("summary") ||
    q.includes("overview") ||
    q.includes("progress") ||
    q.includes("status")
  ) {
    return handleSummary(ctx);
  }

  // Default: general help
  if (isArabic) {
    return {
      message: `مرحبًا! أنا مساعدك الأكاديمي الذكي. أستطيع مساعدتك في:

📋 **توصيات المقررات** - "ما الذي يجب أن أختاره في الفصل القادم؟"
🔒 **التحقق من المتطلبات السابقة** - "لماذا هذا المقرر مقفل؟"
📊 **تحليل الصعوبة** - "ما هو أصعب مقرر؟"
🎯 **التخطيط للتخرج** - "هل أستطيع التخرج خلال 4 فصول؟"
⚡ **الخطة الأسرع** - "أظهر لي أسرع خطة لتخرج"
📈 **تخطيط GPA** - "أظهر لي خطة GPA الأفضل"
📚 **شرح المتطلبات السابقة** - "اشرح المتطلبات السابقة لأي مقرر"

ما الذي تريد معرفته عن خطتك الدراسية؟`,
      suggestions: [
        "ما الذي يجب أن أختاره في الفصل القادم؟",
        "ما هو أصعب مقرر؟",
        "كم ساعة معتمدة تبقى لدي؟",
        "هل أستطيع التخرج خلال 4 فصول؟",
        "أظهر لي أسرع خطة لتخرج",
        "اشرح المتطلبات السابقة لـ M251",
        "ما هو وضع GPA الحالي؟",
      ],
    };
  }

  return {
    message: `Hello! I'm your AI Academic Assistant. I can help you with:

📋 **Course Recommendations** - "What should I register next semester?"
🔒 **Prerequisite Checks** - "Why is this course locked?"
📊 **Difficulty Analysis** - "Which course is the hardest?"
🎯 **Graduation Planning** - "Can I graduate in 4 semesters?"
⚡ **Fast Track** - "Show me the fastest graduation plan"
📈 **GPA Planning** - "Show me the highest GPA plan"
📚 **Prerequisite Explanations** - "Explain prerequisites for any course"

What would you like to know about your study plan?`,
    suggestions: [
      "What should I register next semester?",
      "Which course is the hardest?",
      "How many credits do I have left?",
      "Can I graduate in 4 semesters?",
      "Show me the fastest graduation plan",
      "Explain prerequisites for M251",
      "What's my current GPA status?",
    ],
  };
}

function handleNextSemesterRecommendation(ctx: AIContext): AIResponse {
  const available = getAvailableForNext(ctx);
  const { gpa } = calculateGPA(ctx.courses);

  if (available.length === 0) {
    return {
      message:
        "🎉 Congratulations! You have completed all available courses. You're ready to graduate!",
      data: { readyToGraduate: true },
    };
  }

  // Sort by priority: prerequisites first, then by mode
  const prioritized = available.sort((a, b) => {
    const aPrereqCount = a.prerequisites.length;
    const bPrereqCount = b.prerequisites.length;
    if (aPrereqCount !== bPrereqCount) return bPrereqCount - aPrereqCount;

    if (ctx.mode === "high-gpa") {
      return DIFFICULTY_VALUES[a.difficulty] - DIFFICULTY_VALUES[b.difficulty];
    }
    if (ctx.mode === "graduate-fast") {
      return b.hours - a.hours;
    }
    return 0;
  });

  const topRecommendations = prioritized.slice(0, 5);
  const totalAvailableHours = available.reduce((s, c) => s + c.hours, 0);
  const nextSemHours = topRecommendations.reduce((s, c) => s + c.hours, 0);

  const hoursLeft = ctx.courses
    .filter((c) => c.status !== "Completed")
    .reduce((s, c) => s + c.hours, 0);

  const ctxMode =
    ctx.mode === "graduate-fast"
      ? "🎯 Fast Graduation"
      : ctx.mode === "high-gpa"
      ? "📈 High GPA"
      : "⚖️ Balanced";

  const message = `Based on your current progress (${ctxMode} mode), here are my recommendations:

**📚 Top Recommended Courses for Next Semester:**

${topRecommendations
  .map(
    (c, i) =>
      `${i + 1}. **${c.code}** - ${c.name} (${c.hours} hrs, ${c.difficulty})`
  )
  .join("\n")}

**📊 Quick Stats:**
• Currently available courses: **${available.length}**
• Total available hours: **${totalAvailableHours}**
• Recommended semester load: **${nextSemHours} hrs**
• Remaining total: **${hoursLeft} hrs**
• Current GPA: **${gpa.toFixed(2)}**

💡 *Tip: Always prioritize courses that unlock prerequisites for harder courses later.*`;

  return {
    message,
    suggestions: [
      "Why is M251 locked?",
      "Which course is the hardest?",
      "Show me the fastest graduation plan",
    ],
    data: {
      recommendations: topRecommendations.map((c) => c.code),
      availableCount: available.length,
      remainingHours: hoursLeft,
    },
  };
}

function handleWhyLocked(ctx: AIContext, query: string): AIResponse {
  // Extract course code from the query
  const codeMatch = query.match(/\b([A-Z]{2,4}\d{2,4}[A-Z]?)\b/i);
  const courseCode = codeMatch ? codeMatch[1].toUpperCase() : null;

  if (!courseCode) {
    const lockedCourses = ctx.courses.filter((c) => {
      if (c.status === "Completed" || c.status === "Registered") return false;
      return !arePrerequisitesMet(c, ctx.allCompleted);
    });

    if (lockedCourses.length === 0) {
      return {
        message:
          "✅ Great news! None of your remaining courses are locked. All prerequisites are satisfied!",
      };
    }

    const message = `🔒 **Locked Courses Found: ${lockedCourses.length}**

${lockedCourses
  .map((c) => {
    const missing = getMissingPrerequisites(c, ctx.allCompleted);
    return `• **${c.code}** - ${c.name}: Missing: ${missing.join(", ")}`;
  })
  .join("\n")}

💡 *Complete the missing prerequisite courses first to unlock these.*`;

    return {
      message,
      data: { lockedCourses: lockedCourses.map((c) => c.code) },
    };
  }

  const course = ctx.courses.find(
    (c) => c.code.toUpperCase() === courseCode
  );
  if (!course) {
    return {
      message: `❌ Course **${courseCode}** not found in your study plan. Please check the course code.`,
    };
  }

  if (course.status === "Completed") {
    return {
      message: `✅ **${course.code}** is already completed! No need to worry about prerequisites.`,
    };
  }

  if (course.status === "Registered") {
    return {
      message: `📝 **${course.code}** is currently registered. It will be available after completion.`,
    };
  }

  const missing = getMissingPrerequisites(course, ctx.allCompleted);

  if (missing.length === 0) {
    return {
      message: `✅ **${course.code}** prerequisites are satisfied! You can register for this course.`,
    };
  }

  const missingDetails = missing
    .map((code) => {
      const mc = ctx.courses.find((c) => c.code === code);
      return mc
        ? `• **${code}** - ${mc.name} (${mc.difficulty}, ${mc.hours} hrs)`
        : `• **${code}** - Unknown course`;
    })
    .join("\n");

  return {
    message: `🔒 **${course.code}** is locked.

**Prerequisites needed:**
${missingDetails}

**Course details:**
• **${course.code}** - ${course.name}
• ${course.hours} credit hours | ${course.difficulty}
• Year ${course.year}, ${course.semester === 1 ? "First" : "Second"} Semester

💡 *Complete the missing prerequisites first, then this course will be available.*`,
    data: {
      course: course.code,
      missingPrerequisites: missing,
    },
  };
}

function handleHardestCourse(ctx: AIContext): AIResponse {
  const activeCourses = ctx.courses.filter(
    (c) => c.status !== "Completed" && c.status !== "Dropped"
  );

  if (activeCourses.length === 0) {
    return {
      message: "🎉 You've completed all courses! No harder courses remain.",
    };
  }

  const sorted = [...activeCourses].sort(
    (a, b) => DIFFICULTY_VALUES[b.difficulty] - DIFFICULTY_VALUES[a.difficulty]
  );

  const hardest = sorted.slice(0, 3);
  const totalActiveHours = activeCourses.reduce((s, c) => s + c.hours, 0);

  const message = `**📊 Difficulty Analysis**

**🔥 Hardest Remaining Courses:**
${hardest
  .map(
    (c, i) =>
      `${i + 1}. **${c.code}** - ${c.name} (${c.difficulty}, ${c.hours} hrs)`
  )
  .join("\n")}

**📈 Difficulty Distribution:**
• Easy: ${activeCourses.filter((c) => c.difficulty === "Easy").length} courses
• Normal: ${activeCourses.filter((c) => c.difficulty === "Normal").length} courses
• Medium: ${activeCourses.filter((c) => c.difficulty === "Medium").length} courses
• Hard: ${activeCourses.filter((c) => c.difficulty === "Hard").length} courses
• Very Hard: ${activeCourses.filter((c) => c.difficulty === "Very Hard").length} courses

💡 *Tip: In High GPA mode, hard courses are spread across semesters to balance workload.*`;

  return {
    message,
    data: {
      hardestCourses: hardest.map((c) => c.code),
      totalActiveHours,
    },
  };
}

function handleCreditsLeft(ctx: AIContext): AIResponse {
  const totalCourses = ctx.courses.length;
  const completedHours = ctx.allCompleted.reduce((s, c) => s + c.hours, 0);
  const registeredHours = ctx.allRegistered.reduce((s, c) => s + c.hours, 0);
  const totalHours = ctx.courses.reduce((s, c) => s + c.hours, 0);
  const remainingHours = totalHours - completedHours - registeredHours;
  const remainingCourses = ctx.courses.filter(
    (c) =>
      c.status !== "Completed" && c.status !== "Registered"
  ).length;

  const percentage = totalHours > 0
    ? Math.round(((completedHours + registeredHours) / totalHours) * 100)
    : 0;

  const { gpa } = calculateGPA(ctx.courses);

  return {
    message: `**📊 Credit Progress**

• ✅ Completed: **${completedHours} hrs** (${ctx.allCompleted.length} courses)
• 📝 Registered: **${registeredHours} hrs** (${ctx.allRegistered.length} courses)
• 📋 Remaining: **${remainingHours} hrs** (${remainingCourses} courses)
• 🎯 Total: **${totalHours} hrs** (${totalCourses} courses)
• 📈 Progress: **${percentage}%**
• 🎓 Current GPA: **${gpa.toFixed(2)}**

${
  remainingHours === 0
    ? "🎉 You've completed all required credits!"
    : `💡 You still need ${remainingHours} more credit hours to graduate.`
}`,
    data: {
      completedHours,
      registeredHours,
      remainingHours,
      totalHours,
      percentage,
      gpa: parseFloat(gpa.toFixed(2)),
    },
  };
}

function handleGraduationTimeline(ctx: AIContext, query: string): AIResponse {
  // Extract number of semesters if mentioned
  const semMatch = query.match(/(\d+)\s*semester/i);
  const targetSemesters = semMatch ? parseInt(semMatch[1]) : null;

  const remainingCourses = ctx.courses.filter(
    (c) => c.status !== "Completed"
  );
  const remainingHours = remainingCourses.reduce((s, c) => s + c.hours, 0);

  const creditsPerSemester =
    ctx.mode === "graduate-fast"
      ? ctx.maxCredits
      : ctx.mode === "high-gpa"
      ? 16
      : 18;

  const estimatedSemesters = Math.ceil(remainingHours / creditsPerSemester);
  const estimatedYears = Math.ceil(estimatedSemesters / 2);

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentSem = currentMonth < 6 ? 1 : 2;

  // Calculate graduation year/semester
  let gradYear = currentYear;
  let gradSem = currentSem;
  for (let i = 0; i < estimatedSemesters; i++) {
    if (gradSem === 1) {
      gradSem = 2;
    } else {
      gradSem = 1;
      gradYear++;
    }
  }

  const gradDate = new Date(gradYear, gradSem === 1 ? 1 : 8, 1);
  const gradDateStr = gradDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });

  const feasible = targetSemesters
    ? estimatedSemesters <= targetSemesters
    : true;

  let message = `**🎓 Graduation Analysis**

Based on your current plan (${ctx.mode === "graduate-fast" ? "Fast Graduation" : ctx.mode === "high-gpa" ? "High GPA" : "Balanced"} mode):

• 📋 Remaining hours: **${remainingHours}**
• 📅 Estimated semesters needed: **${estimatedSemesters}**
• 🗓️ Estimated graduation: **${gradDateStr}**
• 📊 Credits per semester: **~${creditsPerSemester}**

💡 *This estimate assumes you follow the recommended plan.*`;

  if (targetSemesters) {
    message += `\n\n${
      feasible
        ? `✅ Yes! You can graduate in **${targetSemesters} semesters** with your current plan.`
        : `⚠️ Graduating in **${targetSemesters} semesters** may not be feasible. You need approximately **${estimatedSemesters} semesters**.`
    }`;
  }

  return {
    message,
    data: {
      remainingHours,
      estimatedSemesters,
      estimatedYears,
      estimatedGraduation: gradDateStr,
      feasible,
    },
  };
}

function handleFastestPlan(ctx: AIContext): AIResponse {
  const remaining = ctx.courses.filter(
    (c) => c.status !== "Completed"
  );
  const remainingHours = remaining.reduce((s, c) => s + c.hours, 0);
  const maxSemesterHours = ctx.maxCredits;

  const semestersNeeded = Math.ceil(remainingHours / maxSemesterHours);
  const totalWeeks = semestersNeeded * 16;

  return {
    message: `**⚡ Fastest Graduation Plan**

🎯 Current mode: **Fast Graduation**
📊 Max credits per semester: **${maxSemesterHours} hrs**
📋 Remaining hours: **${remainingHours} hrs**
📅 Estimated semesters: **${semestersNeeded}** (${totalWeeks} weeks)

**💡 Tips for Fast Graduation:**
• Take the maximum allowed credits every semester (${maxSemesterHours} hrs)
• Prioritize courses with many prerequisites
• Consider summer semesters for extra credits
• Focus on completing prerequisite chains early
• Register for courses that unlock multiple future courses

${
  ctx.mode !== "graduate-fast"
    ? "\n⚠️ *You are currently not in Fast Graduation mode. Switch to this mode in the roadmap settings to get the fastest plan.*"
    : ""
}`,
    data: {
      remainingHours,
      semestersNeeded,
      totalWeeks,
      maxPerSemester: maxSemesterHours,
    },
  };
}

function handleHighGPAAdvice(ctx: AIContext): AIResponse {
  const { gpa } = calculateGPA(ctx.courses);

  const hardCourses = ctx.courses.filter(
    (c) =>
      c.status !== "Completed" &&
      (c.difficulty === "Hard" || c.difficulty === "Very Hard")
  );
  const easyCourses = ctx.courses.filter(
    (c) =>
      c.status !== "Completed" &&
      (c.difficulty === "Easy" || c.difficulty === "Normal")
  );
  const mediumCourses = ctx.courses.filter(
    (c) => c.status !== "Completed" && c.difficulty === "Medium"
  );

  return {
    message: `**📈 High GPA Strategy Guide**

🎯 Current mode: **High GPA**
📊 Current GPA: **${gpa.toFixed(2)}**

**Course Distribution Plan:**
• 🔴 Hard courses left: ${hardCourses.length}
• 🟡 Medium courses left: ${mediumCourses.length}
• 🟢 Easy courses left: ${easyCourses.length}

**💡 Tips for Maximizing GPA:**
• **Never take more than 1-2 hard courses per semester**
• Balance each semester: mix easy and difficult courses
• Keep semester load at **14-16 credits** for optimal focus
• Complete easy courses first to build GPA buffer
• Retake failed courses immediately to replace grades
• Use the What-If GPA Simulator to plan grade targets

**📊 Recommended Semester Mix:**
• 1 Hard/Very Hard + 2 Medium + 1 Easy = Balanced load
• Or: 3 Medium + 2 Easy = Safe semester

${
  hardCourses.length > 2
    ? `\n⚠️ You have ${hardCourses.length} hard courses remaining. Plan to spread these across at least ${Math.ceil(
        hardCourses.length / 2
      )} semesters.`
    : ""
}`,
    data: {
      currentGPA: gpa,
      hardRemaining: hardCourses.length,
      mediumRemaining: mediumCourses.length,
      easyRemaining: easyCourses.length,
    },
  };
}

function handleExplainPrerequisites(ctx: AIContext, query: string): AIResponse {
  const codeMatch = query.match(/\b([A-Z]{2,4}\d{2,4}[A-Z]?)\b/i);
  const courseCode = codeMatch ? codeMatch[1].toUpperCase() : null;

  if (!courseCode) {
    // General prerequisite explanation
    const courseExamples = ctx.courses
      .filter((c) => c.prerequisites.length > 0)
      .slice(0, 5);

    return {
      message: `**📚 Prerequisite System Explained**

Prerequisites are courses you must complete before you can register for a more advanced course.

**Example prerequisite chains:**
${courseExamples
  .map(
    (c) =>
      `• **${c.code}** (${c.name}) ← ${c.prerequisites.join(", ")}`
  )
  .join("\n")}

**How it works:**
1. ✅ Complete the prerequisite course
2. 🔓 The dependent course becomes available
3. 📝 Register for the unlocked course

💡 *To check a specific course, ask: "Explain prerequisites for COURSE_CODE"*`,
    };
  }

  const course = ctx.courses.find(
    (c) => c.code.toUpperCase() === courseCode
  );
  if (!course) {
    return {
      message: `❌ Course **${courseCode}** not found.`,
    };
  }

  if (course.prerequisites.length === 0) {
    return {
      message: `✅ **${course.code}** (${course.name}) has **no prerequisites**. You can register anytime!`,
    };
  }

  const prereqDetails = course.prerequisites
    .map((code) => {
      const pc = ctx.courses.find((c) => c.code === code);
      const status = ctx.completedCodes.includes(code)
        ? "✅ Completed"
        : ctx.registeredCodes.includes(code)
        ? "📝 Registered"
        : "❌ Not Completed";
      return pc
        ? `• **${code}** - ${pc.name} (${pc.hours} hrs, ${pc.difficulty}) — ${status}`
        : `• **${code}** — ${status}`;
    })
    .join("\n");

  const allMet = course.prerequisites.every((p) =>
    ctx.completedCodes.includes(p)
  );

  return {
    message: `**📚 Prerequisites for ${course.code} (${course.name})**

**Required:**
${prereqDetails}

**Status:** ${
      allMet
        ? "✅ All prerequisites satisfied! You can register."
        : "🔒 Some prerequisites are not yet completed."
    }

**Course Info:**
• ${course.hours} credit hours | ${course.difficulty}
• Year ${course.year}, ${course.semester === 1 ? "First" : "Second"} Semester

💡 *Complete all missing prerequisites to unlock this course.*`,
    data: {
      course: course.code,
      prerequisites: course.prerequisites,
      allMet,
    },
  };
}

function handleGPAQuery(ctx: AIContext): AIResponse {
  const { gpa, totalGradePoints, totalCredits } = calculateGPA(ctx.courses);
  const remainingCourses = ctx.courses.filter(
    (c) => c.status !== "Completed"
  );
  const remainingHours = remainingCourses.reduce((s, c) => s + c.hours, 0);

  // Calculate max possible GPA if all remaining courses are A+
  const maxPossibleGradePoints =
    totalGradePoints + remainingHours * 4.0;
  const maxPossibleGPA = maxPossibleGradePoints / (totalCredits + remainingHours);

  // Calculate what GPA needed for target (3.0, 3.5, 3.7)
  const gpaTargets = [3.0, 3.5, 3.7].map((target) => {
    const neededPoints = target * (totalCredits + remainingHours) - totalGradePoints;
    const averageGradeNeeded = remainingHours > 0 ? neededPoints / remainingHours : 0;
    return {
      target,
      neededPoints: Math.max(0, neededPoints),
      averageGradeNeeded: Math.max(0, Math.min(4.0, averageGradeNeeded)),
    };
  });

  return {
    message: `**📊 GPA Analysis**

**Current GPA:** **${gpa.toFixed(2)}**
• Total Grade Points: **${totalGradePoints.toFixed(1)}**
• Total Credits Attempted: **${totalCredits}**
• Remaining Credits: **${remainingHours}**
• Max Possible GPA: **${maxPossibleGPA.toFixed(2)}**

**🎯 GPA Targets:**
${gpaTargets
  .map(
    (t) =>
      `• To reach **${t.target.toFixed(1)}**: Need avg grade of **${gradeToLetter(t.averageGradeNeeded)}** (${t.averageGradeNeeded.toFixed(2)} GPA) per remaining course`
  )
  .join("\n")}

💡 *Use the GPA Simulator to see how different grades affect your GPA.*`,
    data: {
      currentGPA: gpa,
      totalGradePoints,
      totalCredits,
      remainingHours,
      maxPossibleGPA,
    },
  };
}

function handleSummary(ctx: AIContext): AIResponse {
  const completed = ctx.allCompleted;
  const registered = ctx.allRegistered;
  const notStarted = ctx.courses.filter((c) => c.status === "Not Started");
  const failed = ctx.allFailed;

  const completedHours = completed.reduce((s, c) => s + c.hours, 0);
  const registeredHours = registered.reduce((s, c) => s + c.hours, 0);
  const totalHours = ctx.courses.reduce((s, c) => s + c.hours, 0);
  const { gpa } = calculateGPA(ctx.courses);

  return {
    message: `**📋 Study Plan Summary**

**Progress:**
• ✅ Completed: ${completed.length} courses (${completedHours} hrs)
• 📝 Registered: ${registered.length} courses (${registeredHours} hrs)
• 📋 Not Started: ${notStarted.length} courses
• ❌ Failed: ${failed.length} courses
• 🎯 Progress: ${totalHours > 0 ? Math.round(((completedHours + registeredHours) / totalHours) * 100) : 0}%
• 🎓 GPA: ${gpa.toFixed(2)}

**Mode:** ${ctx.mode === "graduate-fast" ? "Fast Graduation" : ctx.mode === "high-gpa" ? "High GPA" : "Balanced"}
**Max Credits/Semester:** ${ctx.maxCredits}

${failed.length > 0 ? `\n⚠️ You have ${failed.length} failed course(s). Consider retaking them to improve your GPA.` : ""}`,
    data: {
      completed: completed.length,
      registered: registered.length,
      notStarted: notStarted.length,
      failed: failed.length,
      completedHours,
      registeredHours,
      gpa,
    },
  };
}

function gradeToLetter(gpaValue: number): string {
  if (gpaValue >= 3.7) return "A/A+";
  if (gpaValue >= 3.3) return "B+";
  if (gpaValue >= 3.0) return "B";
  if (gpaValue >= 2.7) return "B-";
  if (gpaValue >= 2.3) return "C+";
  if (gpaValue >= 2.0) return "C";
  if (gpaValue >= 1.7) return "C-";
  if (gpaValue >= 1.0) return "D";
  return "F";
}

