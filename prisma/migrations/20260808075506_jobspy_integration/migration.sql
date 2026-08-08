-- AlterTable
ALTER TABLE "Internship" ADD COLUMN "jobUrlDirect" TEXT;
ALTER TABLE "Internship" ADD COLUMN "salaryCurrency" TEXT;
ALTER TABLE "Internship" ADD COLUMN "salaryInterval" TEXT;
ALTER TABLE "Internship" ADD COLUMN "salaryMax" REAL;
ALTER TABLE "Internship" ADD COLUMN "salaryMin" REAL;

-- CreateTable
CREATE TABLE "SearchQuery" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "siteNames" TEXT NOT NULL,
    "searchTerm" TEXT NOT NULL,
    "location" TEXT,
    "jobType" TEXT,
    "isRemote" BOOLEAN NOT NULL DEFAULT false,
    "easyApply" BOOLEAN,
    "hoursOld" INTEGER,
    "resultsWanted" INTEGER NOT NULL DEFAULT 20,
    "resultCount" INTEGER NOT NULL DEFAULT 0,
    "newCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "error" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
