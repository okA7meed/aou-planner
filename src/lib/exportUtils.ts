import { Course, GeneratedSemester, Achievement } from "@/types/course";

export function exportToJSON(
  courses: Course[],
  semesters: GeneratedSemester[],
  achievements: Achievement[],
  currentGPA: number
): string {
  const data = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    courses,
    roadmap: semesters,
    achievements,
    currentGPA,
  };
  return JSON.stringify(data, null, 2);
}

export function exportToCSV(courses: Course[]): string {
  const headers = [
    "Code",
    "Name",
    "Credit Hours",
    "Difficulty",
    "Status",
    "Prerequisites",
    "Year",
    "Semester",
    "Grade",
    "GPA Value",
  ];

  const rows = courses.map((c) => [
    c.code,
    `"${c.name}"`,
    c.hours.toString(),
    c.difficulty,
    c.status,
    `"${c.prerequisites.join("; ")}"`,
    c.year.toString(),
    c.semester.toString(),
    c.grade || "",
    c.gpaValue?.toString() || "",
  ]);

  return [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");
}

export function exportToPrintFriendly(
  courses: Course[],
  semesters: GeneratedSemester[],
  stats: {
    completedHours: number;
    registeredHours: number;
    remainingHours: number;
    progressPercentage: number;
  }
): string {
  const completed = courses.filter((c) => c.status === "Completed");
  const registered = courses.filter((c) => c.status === "Registered");
  const notStarted = courses.filter((c) => c.status === "Not Started");

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AOU Study Plan - Print</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 40px; color: #1a1a2e; }
    h1 { color: #2563eb; margin-bottom: 8px; }
    h2 { color: #374151; margin-top: 30px; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 20px 0; }
    .stat { background: #f3f4f6; padding: 16px; border-radius: 8px; }
    .stat-label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
    .stat-value { font-size: 24px; font-weight: bold; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th { background: #f3f4f6; text-align: left; padding: 8px 12px; font-size: 12px; text-transform: uppercase; color: #6b7280; }
    td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; }
    .completed { color: #059669; }
    .registered { color: #2563eb; }
    .not-started { color: #6b7280; }
    .section { page-break-inside: avoid; }
    .print-btn { display: none; }
  </style>
</head>
<body>
  <h1>AOU Computer Science Study Plan</h1>
  <p>Generated on ${new Date().toLocaleDateString()}</p>

  <div class="stats">
    <div class="stat">
      <div class="stat-label">Completed Hours</div>
      <div class="stat-value">${stats.completedHours}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Registered Hours</div>
      <div class="stat-value">${stats.registeredHours}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Remaining Hours</div>
      <div class="stat-value">${stats.remainingHours}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Progress</div>
      <div class="stat-value">${stats.progressPercentage}%</div>
    </div>
  </div>

  <h2>Completed Courses (${completed.length})</h2>
  <table>
    <tr><th>Code</th><th>Name</th><th>Hours</th><th>Difficulty</th></tr>
    ${completed.map((c) => `<tr><td>${c.code}</td><td>${c.name}</td><td>${c.hours}</td><td>${c.difficulty}</td></tr>`).join("")}
  </table>

  <h2>Registered Courses (${registered.length})</h2>
  <table>
    <tr><th>Code</th><th>Name</th><th>Hours</th></tr>
    ${registered.map((c) => `<tr><td>${c.code}</td><td>${c.name}</td><td>${c.hours}</td></tr>`).join("")}
  </table>

  <h2>Study Plan - ${semesters.length} Semesters</h2>
  ${semesters.map((sem) => `
    <div class="section">
      <h3>${sem.name}</h3>
      <table>
        <tr><th>Code</th><th>Name</th><th>Hours</th><th>Difficulty</th></tr>
        ${sem.courses.map((c) => `<tr><td>${c.code}</td><td>${c.name}</td><td>${c.hours}</td><td>${c.difficulty}</td></tr>`).join("")}
        <tr style="font-weight: bold;"><td colspan="2">Total</td><td>${sem.totalHours}</td><td>${sem.difficultyLabel}</td></tr>
      </table>
    </div>
  `).join("")}

  <h2>Remaining Courses (${notStarted.length})</h2>
  <table>
    <tr><th>Code</th><th>Name</th><th>Hours</th><th>Difficulty</th></tr>
    ${notStarted.map((c) => `<tr><td>${c.code}</td><td>${c.name}</td><td>${c.hours}</td><td>${c.difficulty}</td></tr>`).join("")}
  </table>

  <script>window.print();</script>
</body>
</html>`;

  return html;
}

export function downloadFile(
  content: string,
  filename: string,
  type: string
): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportToPDF(
  courses: Course[],
  semesters: GeneratedSemester[],
  stats: {
    completedHours: number;
    registeredHours: number;
    remainingHours: number;
    progressPercentage: number;
  }
): Promise<void> {
  const html = exportToPrintFriendly(courses, semesters, stats);
  downloadFile(html, "aou-study-plan.html", "text/html");
}

