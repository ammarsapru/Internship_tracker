import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import {
  SOURCE_REPO_LABELS,
  JOBSPY_SITE_LABELS,
  type SourceRepo,
  type JobSpySite,
} from "@/lib/constants"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sourceLabel(source: string): string {
  if (source.startsWith("jobspy:")) {
    const site = source.slice("jobspy:".length) as JobSpySite
    return `${JOBSPY_SITE_LABELS[site] ?? site} (live)`
  }
  return SOURCE_REPO_LABELS[source as SourceRepo] ?? source
}

export function formatSalary(
  salaryMin: number | null,
  salaryMax: number | null,
  salaryInterval: string | null
): string | null {
  if (salaryMin == null && salaryMax == null) return null
  const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`
  const range =
    salaryMin != null && salaryMax != null
      ? `${fmt(salaryMin)}–${fmt(salaryMax)}`
      : fmt((salaryMin ?? salaryMax)!)
  const interval = salaryInterval
    ? `/${salaryInterval.replace("yearly", "yr").replace("hourly", "hr")}`
    : ""
  return `${range}${interval}`
}
