-- CreateTable
CREATE TABLE "Internship" (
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
    "source" TEXT NOT NULL DEFAULT 'simplify',
    "lat" REAL,
    "lng" REAL,
    "locationLabel" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "internshipId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'WISHLIST',
    "notes" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "appliedAt" DATETIME,
    "followUpAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Application_internshipId_fkey" FOREIGN KEY ("internshipId") REFERENCES "Internship" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "internshipId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Document_internshipId_fkey" FOREIGN KEY ("internshipId") REFERENCES "Internship" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "fullName" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "targetRoles" TEXT NOT NULL DEFAULT 'Software Engineering Intern',
    "school" TEXT NOT NULL DEFAULT '',
    "gradYear" INTEGER,
    "masterResume" TEXT NOT NULL DEFAULT '',
    "resumeRules" TEXT NOT NULL DEFAULT '',
    "coverLetterRules" TEXT NOT NULL DEFAULT '',
    "optCptFilter" TEXT NOT NULL DEFAULT 'ALL',
    "preferredCategories" TEXT NOT NULL DEFAULT '[]',
    "preferredTerms" TEXT NOT NULL DEFAULT '["Summer 2027","Fall 2026"]',
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Application_internshipId_key" ON "Application"("internshipId");
