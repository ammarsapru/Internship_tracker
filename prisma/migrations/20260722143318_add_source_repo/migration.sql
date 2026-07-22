/*
  Warnings:

  - You are about to drop the column `source` on the `Internship` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Internship" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "locations" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "companyUrl" TEXT,
    "category" TEXT NOT NULL DEFAULT 'OTHER',
    "sponsorship" TEXT NOT NULL DEFAULT 'OTHER',
    "terms" TEXT NOT NULL,
    "isPartTime" BOOLEAN NOT NULL DEFAULT false,
    "degrees" TEXT,
    "isFaang" BOOLEAN NOT NULL DEFAULT false,
    "requiresGrad" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "datePosted" DATETIME,
    "sourceRepo" TEXT NOT NULL DEFAULT 'SimplifyJobs/Summer2026-Internships',
    "sourceRepos" TEXT NOT NULL DEFAULT '[]',
    "lat" REAL,
    "lng" REAL,
    "locationLabel" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Internship" ("active", "category", "company", "companyUrl", "createdAt", "datePosted", "degrees", "id", "isFaang", "isPartTime", "lat", "lng", "locationLabel", "locations", "requiresGrad", "role", "sponsorship", "terms", "updatedAt", "url") SELECT "active", "category", "company", "companyUrl", "createdAt", "datePosted", "degrees", "id", "isFaang", "isPartTime", "lat", "lng", "locationLabel", "locations", "requiresGrad", "role", "sponsorship", "terms", "updatedAt", "url" FROM "Internship";
DROP TABLE "Internship";
ALTER TABLE "new_Internship" RENAME TO "Internship";
CREATE UNIQUE INDEX "Internship_url_key" ON "Internship"("url");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
