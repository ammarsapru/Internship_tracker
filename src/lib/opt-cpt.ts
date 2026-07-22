import type { OptCptFilter } from "@/lib/constants";
import type { InternshipDTO } from "@/lib/types";

/**
 * OPT/CPT filter: international students on OPT/CPT need employers willing
 * to hire without requiring existing work authorization. This filters the
 * internship list according to the user's sponsorship preference.
 */
export function applyOptCptFilter(
  internships: InternshipDTO[],
  filter: OptCptFilter
): InternshipDTO[] {
  switch (filter) {
    case "SPONSORS_ONLY":
      return internships.filter((i) => i.sponsorship === "OFFERS_SPONSORSHIP");
    case "NO_CITIZENSHIP_REQUIRED":
      return internships.filter((i) => i.sponsorship !== "US_CITIZENSHIP_REQUIRED");
    case "EXCLUDE_NO_SPONSORSHIP":
      return internships.filter(
        (i) =>
          i.sponsorship !== "DOES_NOT_OFFER_SPONSORSHIP" &&
          i.sponsorship !== "US_CITIZENSHIP_REQUIRED"
      );
    case "ALL":
    default:
      return internships;
  }
}
