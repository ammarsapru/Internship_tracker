import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runJobSpySearch } from "@/lib/jobspy";
import { serializeInternship, serializeSearchQuery } from "@/lib/serialize";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    siteNames,
    searchTerm,
    location,
    jobType,
    isRemote,
    easyApply,
    hoursOld,
    resultsWanted,
    distance,
    countryIndeed,
    proxies,
  } = body as {
    siteNames?: string[];
    searchTerm?: string;
    location?: string;
    jobType?: string;
    isRemote?: boolean;
    easyApply?: boolean;
    hoursOld?: number;
    resultsWanted?: number;
    distance?: number;
    countryIndeed?: string;
    proxies?: string[];
  };

  if (!searchTerm || !siteNames?.length) {
    return NextResponse.json(
      { error: "searchTerm and at least one site are required" },
      { status: 400 }
    );
  }

  const searchQuery = await prisma.searchQuery.create({
    data: {
      siteNames: JSON.stringify(siteNames),
      searchTerm,
      location: location || null,
      jobType: jobType || null,
      isRemote: !!isRemote,
      easyApply: easyApply ?? null,
      hoursOld: hoursOld ?? null,
      resultsWanted: resultsWanted ?? 20,
      status: "PENDING",
    },
  });

  try {
    const results = await runJobSpySearch({
      site_name: siteNames,
      search_term: searchTerm,
      location,
      job_type: jobType,
      is_remote: isRemote,
      easy_apply: easyApply,
      hours_old: hoursOld,
      results_wanted: resultsWanted,
      distance,
      country_indeed: countryIndeed,
      proxies,
    });

    let newCount = 0;
    const internships = [];
    for (const r of results) {
      const existing = await prisma.internship.findUnique({ where: { url: r.url } });
      if (!existing) newCount += 1;

      const row = await prisma.internship.upsert({
        where: { url: r.url },
        create: {
          company: r.company,
          role: r.role,
          locations: JSON.stringify(r.locations),
          url: r.url,
          jobUrlDirect: r.jobUrlDirect,
          companyUrl: r.companyUrl,
          category: r.category,
          sponsorship: r.sponsorship,
          terms: JSON.stringify(r.terms),
          isPartTime: r.isPartTime,
          degrees: JSON.stringify(r.degrees ?? []),
          isFaang: r.isFaang,
          requiresGrad: r.requiresGrad,
          active: r.active,
          datePosted: r.datePosted ? new Date(r.datePosted * 1000) : null,
          sourceRepo: r.sourceRepo,
          sourceRepos: JSON.stringify([r.sourceRepo]),
          salaryMin: r.salaryMin,
          salaryMax: r.salaryMax,
          salaryCurrency: r.salaryCurrency,
          salaryInterval: r.salaryInterval,
          description: r.description,
          lat: r.lat,
          lng: r.lng,
          locationLabel: r.locationLabel,
        },
        update: {
          // Refresh volatile fields; keep the original sourceRepo/kanban state intact.
          description: r.description ?? undefined,
          salaryMin: r.salaryMin,
          salaryMax: r.salaryMax,
          salaryCurrency: r.salaryCurrency,
          salaryInterval: r.salaryInterval,
          active: r.active,
        },
        include: { application: true },
      });
      internships.push(serializeInternship(row));
    }

    const updatedQuery = await prisma.searchQuery.update({
      where: { id: searchQuery.id },
      data: { status: "DONE", resultCount: results.length, newCount },
    });

    return NextResponse.json({
      searchQuery: serializeSearchQuery(updatedQuery),
      internships,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await prisma.searchQuery.update({
      where: { id: searchQuery.id },
      data: { status: "ERROR", error: message },
    });
    return NextResponse.json(
      {
        error:
          "Job search failed. Make sure Python and JobSpy are installed on this machine (pip install -r scripts/requirements.txt).",
        detail: message,
      },
      { status: 502 }
    );
  }
}
