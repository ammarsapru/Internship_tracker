export const KANBAN_STATUSES = [
  "WISHLIST",
  "APPLIED",
  "OA",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
] as const;
export type KanbanStatus = (typeof KANBAN_STATUSES)[number];

export const KANBAN_LABELS: Record<KanbanStatus, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  OA: "Online Assessment",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export const CATEGORIES = [
  "SOFTWARE",
  "AI_ML_DATA",
  "HARDWARE",
  "PRODUCT",
  "QUANT",
  "OTHER",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  SOFTWARE: "Software Engineering",
  AI_ML_DATA: "AI / ML / Data Science",
  HARDWARE: "Hardware Engineering",
  PRODUCT: "Product Management",
  QUANT: "Quantitative Finance",
  OTHER: "Other",
};

export const SPONSORSHIPS = [
  "OFFERS_SPONSORSHIP",
  "DOES_NOT_OFFER_SPONSORSHIP",
  "US_CITIZENSHIP_REQUIRED",
  "OTHER",
] as const;
export type Sponsorship = (typeof SPONSORSHIPS)[number];

export const SPONSORSHIP_LABELS: Record<Sponsorship, string> = {
  OFFERS_SPONSORSHIP: "Offers sponsorship",
  DOES_NOT_OFFER_SPONSORSHIP: "Does not offer sponsorship",
  US_CITIZENSHIP_REQUIRED: "Requires U.S. citizenship",
  OTHER: "Unspecified",
};

export const OPT_CPT_FILTERS = [
  "ALL",
  "SPONSORS_ONLY",
  "NO_CITIZENSHIP_REQUIRED",
  "EXCLUDE_NO_SPONSORSHIP",
] as const;
export type OptCptFilter = (typeof OPT_CPT_FILTERS)[number];

export const OPT_CPT_FILTER_LABELS: Record<OptCptFilter, string> = {
  ALL: "Show all roles (no filtering)",
  SPONSORS_ONLY: "Only show roles that explicitly offer sponsorship",
  NO_CITIZENSHIP_REQUIRED: "Hide roles that require U.S. citizenship",
  EXCLUDE_NO_SPONSORSHIP: "Hide roles that do not offer sponsorship",
};

export const DOCUMENT_TYPES = [
  "RESUME",
  "COVER_LETTER",
  "COMPANY_INFO",
  "PROJECT_RECOMMENDATIONS",
] as const;
export type DocumentTypeT = (typeof DOCUMENT_TYPES)[number];

export const TARGET_TERMS = ["Summer 2027", "Fall 2026"] as const;

// GitHub repos postings are pulled from. Many postings are cross-posted
// across these repos verbatim; seeding dedupes by application URL (and a
// fuzzy company+role+location match for repos that redirect through their
// own URLs) and keeps every repo it was found in under sourceRepos.
export const SOURCE_REPOS = [
  "SimplifyJobs/Summer2026-Internships",
  "pittcsc/Summer2026-Internships",
  "vanshb03/Summer2026-Internships",
  "dreamworkhq/Tech-Internships-2027",
] as const;
export type SourceRepo = (typeof SOURCE_REPOS)[number];

export const SOURCE_REPO_LABELS: Record<SourceRepo, string> = {
  "SimplifyJobs/Summer2026-Internships": "SimplifyJobs",
  "pittcsc/Summer2026-Internships": "Pitt CSC",
  "vanshb03/Summer2026-Internships": "vanshb03",
  "dreamworkhq/Tech-Internships-2027": "DreamWorkHQ",
};

// Live search sites, via https://github.com/speedyapply/JobSpy (read-only,
// no login - public job board search results).
export const JOBSPY_SITES = [
  "linkedin",
  "indeed",
  "glassdoor",
  "zip_recruiter",
  "google",
  "bayt",
  "naukri",
  "bdjobs",
] as const;
export type JobSpySite = (typeof JOBSPY_SITES)[number];

export const JOBSPY_SITE_LABELS: Record<JobSpySite, string> = {
  linkedin: "LinkedIn",
  indeed: "Indeed",
  glassdoor: "Glassdoor",
  zip_recruiter: "ZipRecruiter",
  google: "Google Jobs",
  bayt: "Bayt",
  naukri: "Naukri",
  bdjobs: "Bdjobs",
};

export const JOBSPY_JOB_TYPES = ["internship", "fulltime", "parttime", "contract"] as const;
export type JobSpyJobType = (typeof JOBSPY_JOB_TYPES)[number];
