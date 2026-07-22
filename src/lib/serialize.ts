import type { Internship, Application } from "@prisma/client";
import type { InternshipDTO } from "@/lib/types";

function safeParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function serializeInternship(
  row: Internship & { application: Application | null }
): InternshipDTO {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    locations: safeParse<string[]>(row.locations, []),
    url: row.url,
    companyUrl: row.companyUrl,
    category: row.category as InternshipDTO["category"],
    sponsorship: row.sponsorship as InternshipDTO["sponsorship"],
    terms: safeParse<string[]>(row.terms, []),
    isPartTime: row.isPartTime,
    degrees: safeParse<string[]>(row.degrees, []),
    isFaang: row.isFaang,
    requiresGrad: row.requiresGrad,
    active: row.active,
    datePosted: row.datePosted ? row.datePosted.toISOString() : null,
    sourceRepo: row.sourceRepo,
    sourceRepos: safeParse<string[]>(row.sourceRepos, [row.sourceRepo]),
    lat: row.lat,
    lng: row.lng,
    locationLabel: row.locationLabel,
    createdAt: row.createdAt.toISOString(),
    application: row.application
      ? {
          id: row.application.id,
          status: row.application.status as NonNullable<
            InternshipDTO["application"]
          >["status"],
          notes: row.application.notes,
          order: row.application.order,
          appliedAt: row.application.appliedAt
            ? row.application.appliedAt.toISOString()
            : null,
          followUpAt: row.application.followUpAt
            ? row.application.followUpAt.toISOString()
            : null,
        }
      : null,
  };
}
