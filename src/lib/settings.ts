import { prisma } from "@/lib/prisma";
import type { SettingsDTO } from "@/lib/types";

export async function getSettings(): Promise<SettingsDTO> {
  const row = await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    targetRoles: row.targetRoles,
    school: row.school,
    gradYear: row.gradYear,
    linkedinUrl: row.linkedinUrl,
    githubUrl: row.githubUrl,
    portfolioUrl: row.portfolioUrl,
    masterResume: row.masterResume,
    masterResumeFilename: row.masterResumeFilename,
    resumeRules: row.resumeRules,
    coverLetterRules: row.coverLetterRules,
    optCptFilter: row.optCptFilter,
    preferredCategories: safeParse<string[]>(row.preferredCategories, []),
    preferredTerms: safeParse<string[]>(row.preferredTerms, [
      "Summer 2027",
      "Fall 2026",
    ]),
  };
}

function safeParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
