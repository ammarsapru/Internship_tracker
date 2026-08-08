import type { InternshipDTO, SettingsDTO } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/constants";

const MAX_DESCRIPTION_CHARS = 4000;

function internshipContext(internship: InternshipDTO) {
  const base = `Company: ${internship.company}
Role: ${internship.role}
Category: ${CATEGORY_LABELS[internship.category]}
Location(s): ${internship.locations.join(", ")}
Term(s): ${internship.terms.join(", ")}
Sponsorship: ${internship.sponsorship.replaceAll("_", " ")}
Listing URL: ${internship.url}`;

  if (!internship.description) return base;

  const description =
    internship.description.length > MAX_DESCRIPTION_CHARS
      ? internship.description.slice(0, MAX_DESCRIPTION_CHARS) + "\n[...truncated]"
      : internship.description;

  return `${base}

FULL JOB POSTING TEXT (use this to match keywords, required skills, and responsibilities precisely):
${description}`;
}

export function buildResumePrompt(internship: InternshipDTO, settings: SettingsDTO) {
  return `You are an expert resume writer helping a student apply to an internship.

CANDIDATE PROFILE
Name: ${settings.fullName || "(not provided)"}
Email: ${settings.email || "(not provided)"}
Phone: ${settings.phone || "(not provided)"}
School: ${settings.school || "(not provided)"}
Graduation year: ${settings.gradYear ?? "(not provided)"}
Target roles: ${settings.targetRoles || "(not provided)"}

MASTER RESUME (base content to draw from, reorder/emphasize but do not invent new experience):
${settings.masterResume || "(no master resume on file — write a strong generic template with clearly marked [placeholder] sections for the candidate to fill in)"}

CUSTOM RULES the candidate has set for how their resume should be tailored (follow these strictly):
${settings.resumeRules || "(no custom rules set — use standard best practices: concise bullet points, quantified impact, reverse-chronological order, one page)"}

TARGET INTERNSHIP
${internshipContext(internship)}

TASK
Produce a tailored, ATS-friendly one-page resume in clean Markdown for this specific internship. Emphasize the master resume content most relevant to this role and category. If the full job posting text is included above, mirror its key terms and required skills where genuinely supported by the master resume. Do not fabricate experience, skills, or metrics that are not present in the master resume. Output ONLY the resume content in Markdown — no commentary, no explanations, no code fences.`;
}

export function buildCoverLetterPrompt(
  internship: InternshipDTO,
  settings: SettingsDTO
) {
  return `You are an expert cover letter writer helping a student apply to an internship.

CANDIDATE PROFILE
Name: ${settings.fullName || "(not provided)"}
Email: ${settings.email || "(not provided)"}
School: ${settings.school || "(not provided)"}
Graduation year: ${settings.gradYear ?? "(not provided)"}
Target roles: ${settings.targetRoles || "(not provided)"}

MASTER RESUME (background to draw from, do not invent new experience):
${settings.masterResume || "(no master resume on file — write a strong generic template with clearly marked [placeholder] sections)"}

CUSTOM RULES the candidate has set for how their cover letters should be written (follow these strictly, e.g. tone, length, structure):
${settings.coverLetterRules || "(no custom rules set — use standard best practices: 3-4 paragraphs, enthusiastic but professional tone, specific to the company)"}

TARGET INTERNSHIP
${internshipContext(internship)}

TASK
Write a tailored cover letter (under 400 words) for this specific internship and company. Reference something specific and genuine about the role or company. Draw only on real experience from the master resume. Output ONLY the cover letter text — no commentary, no explanations, no markdown code fences, no placeholder brackets left unresolved unless information is genuinely missing.`;
}

export function buildCompanyInfoPrompt(internship: InternshipDTO) {
  return `Research the company "${internship.company}" as a prospective internship employer for the role "${internship.role}".

${internshipContext(internship)}

TASK
Produce a concise but useful research brief in Markdown with these sections:
## Overview
1-2 sentences on what the company does.
## Why this role
What this team/role likely focuses on, based on the title and category.
## Recent news & signals
Anything notable you know about the company (funding, product launches, culture) — if uncertain, say so rather than guessing specifics.
## Interview & application tips
Practical tips for applying to this company/role.
## Good questions to ask
3 thoughtful questions the candidate could ask an interviewer.

Be honest about the limits of your knowledge — do not fabricate specific facts, dates, or numbers you are not confident about. Output ONLY the Markdown brief, no extra commentary.`;
}

export function buildProjectRecommendationsPrompt(
  internship: InternshipDTO,
  settings: SettingsDTO
) {
  return `You are a technical career mentor helping a student strengthen their resume for a specific internship.

CANDIDATE'S CURRENT RESUME (their real, existing experience — do not treat this as exhaustive of their ability, just what's documented so far):
${settings.masterResume || "(no master resume on file — recommend broadly useful projects for this role/category instead of gap-filling specific ones)"}

TARGET INTERNSHIP
${internshipContext(internship)}

TASK
Identify the gap between what this posting is looking for and what the resume currently demonstrates, then recommend projects to close it. Output Markdown with these sections:
## Skills & requirements this posting emphasizes
Short bullet list, pulled from the job posting text if included above, otherwise inferred from the role/category.
## What the resume already covers
Short bullet list of relevant existing experience.
## Gaps
The specific skills/requirements above that the resume does NOT currently demonstrate.
## Recommended projects
3-5 concrete, scoped project ideas (buildable in days-to-a-few-weeks by a student) that would each close one or more of the identified gaps. For each: a one-line description, which gap(s) it addresses, and 2-3 specific technologies/techniques to use so it reads as intentional on a resume.

Be honest and specific — do not pad with generic advice like "build more projects." Output ONLY the Markdown, no extra commentary.`;
}

export function buildProfileExtractionPrompt(sourceText: string) {
  return `Extract the candidate's personal/contact information from the document text below (likely a cover letter or resume). Return ONLY a single JSON object, no markdown code fences, no commentary — just the raw JSON.

Fields (use null for anything not present in the text — never guess or invent a value):
{
  "fullName": string | null,
  "email": string | null,
  "phone": string | null,
  "school": string | null,
  "gradYear": number | null,
  "linkedinUrl": string | null,
  "githubUrl": string | null,
  "portfolioUrl": string | null,
  "targetRoles": string | null
}

DOCUMENT TEXT:
${sourceText.slice(0, 8000)}`;
}
