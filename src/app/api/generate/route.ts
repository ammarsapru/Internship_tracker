import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeInternship } from "@/lib/serialize";
import { getSettings } from "@/lib/settings";
import { runClaude } from "@/lib/claude-cli";
import {
  buildResumePrompt,
  buildCoverLetterPrompt,
  buildCompanyInfoPrompt,
  buildProjectRecommendationsPrompt,
} from "@/lib/prompts";
import { DOCUMENT_TYPES } from "@/lib/constants";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { internshipId, type } = body as { internshipId?: string; type?: string };

  if (!internshipId || !type || !DOCUMENT_TYPES.includes(type as never)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const row = await prisma.internship.findUnique({
    where: { id: internshipId },
    include: { application: true },
  });
  if (!row) {
    return NextResponse.json({ error: "Internship not found" }, { status: 404 });
  }
  const internship = serializeInternship(row);
  const settings = await getSettings();

  let prompt: string;
  if (type === "RESUME") prompt = buildResumePrompt(internship, settings);
  else if (type === "COVER_LETTER") prompt = buildCoverLetterPrompt(internship, settings);
  else if (type === "PROJECT_RECOMMENDATIONS")
    prompt = buildProjectRecommendationsPrompt(internship, settings);
  else prompt = buildCompanyInfoPrompt(internship);

  try {
    const content = await runClaude(prompt);
    const document = await prisma.document.create({
      data: { internshipId, type, content },
    });
    return NextResponse.json({ document });
  } catch (err) {
    console.error("Generation failed", err);
    return NextResponse.json(
      {
        error:
          "Generation failed. Make sure the Claude Code CLI is installed and logged in on this machine.",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 502 }
    );
  }
}
