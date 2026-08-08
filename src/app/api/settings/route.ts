import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();

  const data: Record<string, unknown> = {};
  const stringFields = [
    "fullName",
    "email",
    "phone",
    "targetRoles",
    "school",
    "linkedinUrl",
    "githubUrl",
    "portfolioUrl",
    "masterResume",
    "masterResumeFilename",
    "resumeRules",
    "coverLetterRules",
    "optCptFilter",
  ];
  for (const field of stringFields) {
    if (typeof body[field] === "string") data[field] = body[field];
  }
  if (body.gradYear !== undefined) {
    data.gradYear = body.gradYear === null ? null : Number(body.gradYear);
  }
  if (Array.isArray(body.preferredCategories)) {
    data.preferredCategories = JSON.stringify(body.preferredCategories);
  }
  if (Array.isArray(body.preferredTerms)) {
    data.preferredTerms = JSON.stringify(body.preferredTerms);
  }

  await prisma.settings.upsert({
    where: { id: 1 },
    update: data,
    create: { id: 1, ...data },
  });

  const settings = await getSettings();
  return NextResponse.json({ settings });
}
