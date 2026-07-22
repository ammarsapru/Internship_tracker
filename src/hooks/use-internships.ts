"use client";

import { useCallback, useEffect, useState } from "react";
import type { InternshipDTO } from "@/lib/types";
import type { FilterState } from "@/components/internship-filter-bar";

export function useInternships(filters: FilterState) {
  const [internships, setInternships] = useState<InternshipDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.category && filters.category !== "ALL")
      params.set("category", filters.category);
    if (filters.term && filters.term !== "ALL") params.set("term", filters.term);
    if (filters.sourceRepo && filters.sourceRepo !== "ALL")
      params.set("sourceRepo", filters.sourceRepo);

    const res = await fetch(`/api/internships?${params.toString()}`);
    const data = await res.json();
    setInternships(data.internships ?? []);
    setLoading(false);
  }, [filters.search, filters.category, filters.term, filters.sourceRepo]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { internships, loading, refetch, setInternships };
}
