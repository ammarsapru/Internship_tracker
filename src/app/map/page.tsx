"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useInternships } from "@/hooks/use-internships";
import { InternshipFilterBar, type FilterState } from "@/components/internship-filter-bar";
import { Card } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/constants";

const LeafletMap = dynamic(
  () => import("@/components/leaflet-map").then((m) => m.LeafletMap),
  { ssr: false }
);

const CATEGORY_COLORS: Record<string, string> = {
  SOFTWARE: "#4f46e5",
  AI_ML_DATA: "#0891b2",
  HARDWARE: "#d97706",
  PRODUCT: "#dc2626",
  QUANT: "#16a34a",
  OTHER: "#6b7280",
};

export default function MapPage() {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: "ALL",
    term: "ALL",
    sourceRepo: "ALL",
  });
  const { internships, loading } = useInternships(filters);

  const geocoded = useMemo(() => internships.filter((i) => i.lat != null), [internships]);
  const missing = internships.length - geocoded.length;

  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Map</h1>
        <p className="text-sm text-muted-foreground">
          {geocoded.length} of {internships.length} internships plotted
          {missing > 0 && ` (${missing} without a resolvable location)`}
        </p>
      </div>
      <InternshipFilterBar value={filters} onChange={setFilters} />
      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span
              className="inline-block size-2.5 rounded-full"
              style={{ background: CATEGORY_COLORS[key] }}
            />
            {label}
          </div>
        ))}
      </div>
      <Card className="flex-1 overflow-hidden p-2">
        {loading ? (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            Loading map...
          </div>
        ) : (
          <LeafletMap internships={geocoded} />
        )}
      </Card>
    </div>
  );
}
