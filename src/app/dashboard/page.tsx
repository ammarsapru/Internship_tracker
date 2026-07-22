import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { serializeInternship } from "@/lib/serialize";
import { applyOptCptFilter } from "@/lib/opt-cpt";
import { getSettings } from "@/lib/settings";
import type { OptCptFilter } from "@/lib/constants";
import { CATEGORY_LABELS, KANBAN_LABELS } from "@/lib/constants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardCharts } from "@/components/dashboard-charts";
import { Map, Kanban, Sheet as SheetIcon, ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const [rows, settings] = await Promise.all([
    prisma.internship.findMany({
      include: { application: true },
      orderBy: { datePosted: "desc" },
    }),
    getSettings(),
  ]);

  const all = rows.map(serializeInternship);
  const filtered = applyOptCptFilter(all, settings.optCptFilter as OptCptFilter);

  const statusCounts: Record<string, number> = {};
  for (const i of filtered) {
    const s = i.application?.status ?? "WISHLIST";
    statusCounts[s] = (statusCounts[s] ?? 0) + 1;
  }
  const applied = filtered.filter((i) => i.application && i.application.status !== "WISHLIST").length;
  const interviews = statusCounts["INTERVIEW"] ?? 0;
  const offers = statusCounts["OFFER"] ?? 0;

  const categoryCounts: Record<string, number> = {};
  for (const i of filtered) {
    categoryCounts[i.category] = (categoryCounts[i.category] ?? 0) + 1;
  }

  const termCounts: Record<string, number> = {};
  for (const i of filtered) {
    for (const t of i.terms) termCounts[t] = (termCounts[t] ?? 0) + 1;
  }

  const sourceRepoCounts: Record<string, number> = {};
  let crossPostedCount = 0;
  for (const i of filtered) {
    sourceRepoCounts[i.sourceRepo] = (sourceRepoCounts[i.sourceRepo] ?? 0) + 1;
    if (i.sourceRepos.length > 1) crossPostedCount += 1;
  }

  const recent = filtered.slice(0, 8);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Tracking {filtered.length} internships for {settings.preferredTerms.join(" & ")}
          {settings.optCptFilter !== "ALL" && (
            <> — OPT/CPT filter active</>
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tracked roles</CardDescription>
            <CardTitle className="text-3xl">{filtered.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Applied</CardDescription>
            <CardTitle className="text-3xl">{applied}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Interviewing</CardDescription>
            <CardTitle className="text-3xl">{interviews}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Offers</CardDescription>
            <CardTitle className="text-3xl">{offers}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Link href="/map">
          <Card className="transition-colors hover:bg-accent/50">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Map view</CardTitle>
                <CardDescription>See where roles are located</CardDescription>
              </div>
              <Map className="size-5 text-muted-foreground" />
            </CardHeader>
          </Card>
        </Link>
        <Link href="/kanban">
          <Card className="transition-colors hover:bg-accent/50">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Kanban board</CardTitle>
                <CardDescription>Track application progress</CardDescription>
              </div>
              <Kanban className="size-5 text-muted-foreground" />
            </CardHeader>
          </Card>
        </Link>
        <Link href="/sheets">
          <Card className="transition-colors hover:bg-accent/50">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Sheets & workbooks</CardTitle>
                <CardDescription>Browse roles by category</CardDescription>
              </div>
              <SheetIcon className="size-5 text-muted-foreground" />
            </CardHeader>
          </Card>
        </Link>
      </div>

      <DashboardCharts
        categoryCounts={categoryCounts}
        statusCounts={statusCounts}
        termCounts={termCounts}
        sourceRepoCounts={sourceRepoCounts}
        crossPostedCount={crossPostedCount}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recently posted</CardTitle>
          <CardDescription>Newest listings matching your preferences</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {recent.map((i) => (
            <Link
              key={i.id}
              href={`/internships/${i.id}`}
              className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 hover:opacity-80"
            >
              <div className="flex flex-col">
                <span className="font-medium">
                  {i.company} — {i.role}
                </span>
                <span className="text-xs text-muted-foreground">
                  {i.locations.join(", ")} · {CATEGORY_LABELS[i.category]}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {KANBAN_LABELS[i.application?.status ?? "WISHLIST"]}
                </Badge>
                <ArrowRight className="size-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
          {recent.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No internships match your current filters.{" "}
              <Button variant="link" render={<Link href="/settings" />} className="px-1">
                Adjust settings
              </Button>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
