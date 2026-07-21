"use client";

import { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { DashboardStats, Course } from "@/types/course";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/lib/language-provider";

const COLORS = {
  completed: "#10b981",
  registered: "#3b82f6",
  remaining: "#6b7280",
};

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: "#10b981",
  Normal: "#3b82f6",
  Medium: "#f59e0b",
  Hard: "#f97316",
  "Very Hard": "#ef4444",
};

interface ChartsProps {
  stats: DashboardStats;
  courses: Course[];
}

export function Charts({ stats, courses }: ChartsProps) {
  const { t } = useLanguage();
  const pieData = useMemo(
    () => [
      { name: t("dashboard.completed"), value: stats.completedHours, color: COLORS.completed },
      { name: t("dashboard.registered"), value: stats.registeredHours, color: COLORS.registered },
      { name: t("dashboard.remaining"), value: stats.remainingHours, color: COLORS.remaining },
    ],
    [stats]
  );

  const semesterData = useMemo(() => {
    const grouped: Record<string, { name: string; hours: number; completed: number }> = {};
    courses.forEach((c) => {
      const key = `Y${c.year}-S${c.semester}`;
      if (!grouped[key]) {
        grouped[key] = { name: `Y${c.year} S${c.semester}`, hours: 0, completed: 0 };
      }
      grouped[key].hours += c.hours;
      if (c.status === "Completed") {
        grouped[key].completed += c.hours;
      }
    });
    return Object.values(grouped).sort((a, b) => a.name.localeCompare(b.name));
  }, [courses]);

  const difficultyData = useMemo(() => {
    const grouped: Record<string, { name: string; completed: number; total: number }> = {};
    courses.forEach((c) => {
      if (!grouped[c.difficulty]) {
        grouped[c.difficulty] = { name: c.difficulty, completed: 0, total: 0 };
      }
      grouped[c.difficulty].total += c.hours;
      if (c.status === "Completed") {
        grouped[c.difficulty].completed += c.hours;
      }
    });
    return Object.values(grouped);
  }, [courses]);

  // Total progress percentage per semester
  const progressData = useMemo(() => {
    const grouped: Record<string, { name: string; completion: number }> = {};
    courses.forEach((c) => {
      const key = `Y${c.year}-S${c.semester}`;
      if (!grouped[key]) {
        grouped[key] = { name: `Y${c.year} S${c.semester}`, completion: 0 };
      }
    });
    // Reset and recalculate
    const semesterCourses: Record<string, { completed: number; total: number }> = {};
    courses.forEach((c) => {
      const key = `Y${c.year}-S${c.semester}`;
      if (!semesterCourses[key]) {
        semesterCourses[key] = { completed: 0, total: 0 };
      }
      semesterCourses[key].total += c.hours;
      if (c.status === "Completed") {
        semesterCourses[key].completed += c.hours;
      }
    });
    return Object.entries(semesterCourses).map(([key, val]) => ({
      name: key,
      completion: val.total > 0 ? Math.round((val.completed / val.total) * 100) : 0,
    }));
  }, [courses]);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("dashboard.completed")} vs {t("dashboard.remaining")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-sm text-gray-600 dark:text-gray-400">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("dashboard.credits.breakdown")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={semesterData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar dataKey="total" name={t("dashboard.total.hours")} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name={t("dashboard.completed")} fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("dashboard.progress")} %</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressData} layout="vertical" barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  formatter={(value: any) => [`${value}%`, t("dashboard.progress")]}
                  contentStyle={{
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar
                  dataKey="completion"
                  name={`${t("dashboard.progress")} %`}
                  fill="url(#completionGradient)"
                  radius={[0, 4, 4, 0]}
                />
                <defs>
                  <linearGradient id="completionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

