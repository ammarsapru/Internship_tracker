"use client";

import { useState } from "react";
import { useInternships } from "@/hooks/use-internships";
import { InternshipFilterBar, type FilterState } from "@/components/internship-filter-bar";
import { KanbanBoard } from "@/components/kanban-board";
import type { KanbanStatus } from "@/lib/constants";
import { toast } from "sonner";

export default function KanbanPage() {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: "ALL",
    term: "ALL",
    sourceRepo: "ALL",
  });
  const { internships, loading, setInternships } = useInternships(filters);

  async function handleStatusChange(internshipId: string, status: KanbanStatus) {
    setInternships((prev) =>
      prev.map((i) =>
        i.id === internshipId
          ? {
              ...i,
              application: {
                id: i.application?.id ?? "",
                status,
                notes: i.application?.notes ?? null,
                order: i.application?.order ?? 0,
                appliedAt: i.application?.appliedAt ?? null,
                followUpAt: i.application?.followUpAt ?? null,
              },
            }
          : i
      )
    );

    const res = await fetch(`/api/applications/${internshipId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      toast.error("Failed to update status");
    }
  }

  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Kanban Board</h1>
        <p className="text-sm text-muted-foreground">
          Drag cards between columns to track your application pipeline
        </p>
      </div>
      <InternshipFilterBar value={filters} onChange={setFilters} />
      {loading ? (
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          Loading...
        </div>
      ) : (
        <KanbanBoard internships={internships} onStatusChange={handleStatusChange} />
      )}
    </div>
  );
}
