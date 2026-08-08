import { NextRequest, NextResponse } from "next/server";
import { runClaude } from "@/lib/claude-cli";
import { buildProfileExtractionPrompt } from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 120;

type ExtractedProfile = {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  school: string | null;
  gradYear: number | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  targetRoles: string | null;
};

function extractJson(raw: string): ExtractedProfile {
  const trimmed = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Model did not return JSON");
  return JSON.parse(trimmed.slice(start, end + 1));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const text = (body.text as string | undefined)?.trim();

  if (!text) {
    return NextResponse.json({ error: "No text provided" }, { status: 400 });
  }

  try {
    const raw = await runClaude(buildProfileExtractionPrompt(text));
    const profile = extractJson(raw);
    return NextResponse.json({ profile });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Couldn't extract profile info from that text.",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 502 }
    );
  }
}
