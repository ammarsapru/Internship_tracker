import type { Category, KanbanStatus, Sponsorship } from "@/lib/constants";

export type InternshipDTO = {
  id: string;
  company: string;
  role: string;
  locations: string[];
  url: string;
  companyUrl: string | null;
  category: Category;
  sponsorship: Sponsorship;
  terms: string[];
  isPartTime: boolean;
  degrees: string[];
  isFaang: boolean;
  requiresGrad: boolean;
  active: boolean;
  datePosted: string | null;
  sourceRepo: string;
  sourceRepos: string[];
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  salaryInterval: string | null;
  jobUrlDirect: string | null;
  description: string | null;
  lat: number | null;
  lng: number | null;
  locationLabel: string | null;
  createdAt: string;
  application: {
    id: string;
    status: KanbanStatus;
    notes: string | null;
    order: number;
    appliedAt: string | null;
    followUpAt: string | null;
  } | null;
};

export type SearchQueryDTO = {
  id: string;
  siteNames: string[];
  searchTerm: string;
  location: string | null;
  jobType: string | null;
  isRemote: boolean;
  easyApply: boolean | null;
  hoursOld: number | null;
  resultsWanted: number;
  resultCount: number;
  newCount: number;
  status: string;
  error: string | null;
  createdAt: string;
};

export type SettingsDTO = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  targetRoles: string;
  school: string;
  gradYear: number | null;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  masterResume: string;
  masterResumeFilename: string;
  resumeRules: string;
  coverLetterRules: string;
  optCptFilter: string;
  preferredCategories: string[];
  preferredTerms: string[];
};
