-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "fullName" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "targetRoles" TEXT NOT NULL DEFAULT 'Software Engineering Intern',
    "school" TEXT NOT NULL DEFAULT '',
    "gradYear" INTEGER,
    "linkedinUrl" TEXT NOT NULL DEFAULT '',
    "githubUrl" TEXT NOT NULL DEFAULT '',
    "portfolioUrl" TEXT NOT NULL DEFAULT '',
    "masterResume" TEXT NOT NULL DEFAULT '',
    "masterResumeFilename" TEXT NOT NULL DEFAULT '',
    "resumeRules" TEXT NOT NULL DEFAULT '',
    "coverLetterRules" TEXT NOT NULL DEFAULT '',
    "optCptFilter" TEXT NOT NULL DEFAULT 'ALL',
    "preferredCategories" TEXT NOT NULL DEFAULT '[]',
    "preferredTerms" TEXT NOT NULL DEFAULT '["Summer 2027","Fall 2026"]',
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Settings" ("coverLetterRules", "email", "fullName", "gradYear", "id", "masterResume", "optCptFilter", "phone", "preferredCategories", "preferredTerms", "resumeRules", "school", "targetRoles", "updatedAt") SELECT "coverLetterRules", "email", "fullName", "gradYear", "id", "masterResume", "optCptFilter", "phone", "preferredCategories", "preferredTerms", "resumeRules", "school", "targetRoles", "updatedAt" FROM "Settings";
DROP TABLE "Settings";
ALTER TABLE "new_Settings" RENAME TO "Settings";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
