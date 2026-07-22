"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORY_LABELS, KANBAN_LABELS, SOURCE_REPO_LABELS, type SourceRepo } from "@/lib/constants";

const COLORS = ["#4f46e5", "#0891b2", "#d97706", "#dc2626", "#16a34a", "#7c3aed"];

export function DashboardCharts({
  categoryCounts,
  statusCounts,
  termCounts,
  sourceRepoCounts,
  crossPostedCount,
}: {
  categoryCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  termCounts: Record<string, number>;
  sourceRepoCounts: Record<string, number>;
  crossPostedCount: number;
}) {
  const categoryData = Object.entries(categoryCounts).map(([key, value]) => ({
    name: CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS] ?? key,
    value,
  }));

  const statusData = Object.entries(statusCounts).map(([key, value]) => ({
    name: KANBAN_LABELS[key as keyof typeof KANBAN_LABELS] ?? key,
    value,
  }));

  const termData = Object.entries(termCounts).map(([key, value]) => ({
    name: key,
    value,
  }));

  const sourceRepoData = Object.entries(sourceRepoCounts).map(([key, value]) => ({
    name: SOURCE_REPO_LABELS[key as SourceRepo] ?? key,
    value,
  }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">By category</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
                {categoryData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pipeline status</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData} layout="vertical" margin={{ left: 16 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#4f46e5" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">By term</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={termData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="value" fill="#0891b2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">By source repo</CardTitle>
          <CardDescription>
            {crossPostedCount} listing{crossPostedCount === 1 ? "" : "s"} cross-posted across
            multiple repos (deduplicated to one entry)
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sourceRepoData} layout="vertical" margin={{ left: 16 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#7c3aed" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
