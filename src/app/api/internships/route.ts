import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeInternship } from "@/lib/serialize";
import { applyOptCptFilter } from "@/lib/opt-cpt";
import { getSettings } from "@/lib/settings";
import type { OptCptFilter } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const term = searchParams.get("term");
  const search = searchParams.get("search");
  const sourceRepo = searchParams.get("sourceRepo");
  const useOptCptFilter = searchParams.get("filterOptCpt") !== "false";

  const rows = await prisma.internship.findMany({
    where: {
      ...(category && category !== "ALL" ? { category } : {}),
      ...(search
        ? {
            OR: [
              { company: { contains: search } },
              { role: { contains: search } },
            ],
          }
        : {}),
    },
    include: { application: true },
    orderBy: [{ datePosted: "desc" }],
  });

  let internships = rows.map(serializeInternship);

  if (term && term !== "ALL") {
    internships = internships.filter((i) => i.terms.includes(term));
  }

  if (sourceRepo && sourceRepo !== "ALL") {
    internships = internships.filter((i) => i.sourceRepos.includes(sourceRepo));
  }

  if (useOptCptFilter) {
    const settings = await getSettings();
    internships = applyOptCptFilter(
      internships,
      settings.optCptFilter as OptCptFilter
    );
  }

  return NextResponse.json({ internships });
}
