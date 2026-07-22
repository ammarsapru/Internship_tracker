import { PrismaClient } from "@prisma/client";
import seedData from "./seed-data.json";

const prisma = new PrismaClient();

type SeedRow = {
  company: string;
  role: string;
  locations: string[];
  url: string;
  companyUrl: string | null;
  category: string;
  sponsorship: string;
  terms: string[];
  isPartTime: boolean;
  degrees: string[];
  isFaang: boolean;
  requiresGrad: boolean;
  active: boolean;
  datePosted: number | null;
  sourceRepo: string;
  sourceRepos: string[];
  lat: number | null;
  lng: number | null;
  locationLabel: string | null;
};

async function main() {
  const rows = seedData as SeedRow[];
  console.log(`Seeding ${rows.length} internships...`);

  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  for (const row of rows) {
    await prisma.internship.create({
      data: {
        company: row.company,
        role: row.role,
        locations: JSON.stringify(row.locations),
        url: row.url,
        companyUrl: row.companyUrl,
        category: row.category,
        sponsorship: row.sponsorship,
        terms: JSON.stringify(row.terms),
        isPartTime: row.isPartTime,
        degrees: JSON.stringify(row.degrees ?? []),
        isFaang: row.isFaang,
        requiresGrad: row.requiresGrad,
        active: row.active,
        datePosted: row.datePosted ? new Date(row.datePosted * 1000) : null,
        sourceRepo: row.sourceRepo,
        sourceRepos: JSON.stringify(row.sourceRepos ?? [row.sourceRepo]),
        lat: row.lat,
        lng: row.lng,
        locationLabel: row.locationLabel,
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
