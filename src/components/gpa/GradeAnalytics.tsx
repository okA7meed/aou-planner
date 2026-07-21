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
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { Course } from "@/types/course";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/lib/language-provider";
import {
  getGradeDistribution,
  getGpaTimeline,
  getAllSemesterGpas,
  calculateAouGpa,
} from "@/lib/aouGpaEngine";

interface GradeAnalyticsProps {
  courses: Course[];
}

const GRADE_COLORS: Record<string, string> = {
  A: "#10b981",    // emerald
  "B+": "#3b82f6", // blue
  B: "#f59e0b",    // amber
  "C+": "#f97316", // orange
  C: "#ef4444",    // red
  D: "#8b5cf6",    // violet
  Fail: "#6b7280", // gray
};

export function GradeAnalytics({ courses }: GradeAnalyticsProps) {
  const { t } = useLanguage();
  const gradeDistribution = useMemo(() => getGradeDistribution(courses), [courses]);
  const gpaTimeline = useMemo(() => getGpaTimeline(courses), [courses]);
  const semesterGpas = useMemo(() => getAllSemesterGpas(courses), [courses]);
  const gpaResult = useMemo(() => calculateAouGpa(courses), [courses]);

  const pieData = useMemo(
    () =>
      gradeDistribution
        .filter((d) => d.count > 0)
        .map((d) => ({
          name: d.letter,
          value: d.count,
          color: GRADE_COLORS[d.letter] || "#6b7280",
        })),
    [gradeDistribution]
  );

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* Grade Distribution Pie Chart */}
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">{t("analytics.grade.distribution")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any) => [value, name]}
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
                    <span className="text-xs text-gray-600 dark:text-gray-400">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* GPA Progress by Semester */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">{t("analytics.cgpa.timeline")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gpaTimeline}>
                <defs>
                  <linearGradient id="gpaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 4]}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeGpa"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#gpaGradient)"
                  name={t("dashboard.current.cgpa")}
                  dot={{ r: 4, fill: "#3b82f6" }}
                />
                <Area
                  type="monotone"
                  dataKey="semesterGpa"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="none"
                  name={t("gpa.semester.gpa")}
                  dot={{ r: 3, fill: "#8b5cf6" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Semester GPA Bar Chart */}
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">{t("analytics.gpa.by.semester")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gpaTimeline} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 9, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 4]}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: any) => [value.toFixed(2), "GPA"]}
                  contentStyle={{
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar dataKey="semesterGpa" name={t("gpa.semester.gpa")} radius={[4, 4, 0, 0]}>
                  {gpaTimeline.map((entry, index) => {
                    const color = entry.semesterGpa >= 3.0 ? "#10b981" : entry.semesterGpa >= 2.0 ? "#f59e0b" : "#ef4444";
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Credits Earned Per Semester */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">{t("analytics.credits.per.semester")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gpaTimeline} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: any) => [value, "Credits"]}
                  contentStyle={{
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar dataKey="earnedCredits" name={t("gpa.earned.credits")} radius={[4, 4, 0, 0]}>
                  {gpaTimeline.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.earnedCredits >= 12 ? "#10b981" : entry.earnedCredits >= 8 ? "#3b82f6" : "#f59e0b"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

