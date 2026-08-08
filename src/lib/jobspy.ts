import { spawn } from "node:child_process";
import path from "node:path";

export type JobSpySearchParams = {
  site_name: string[];
  search_term: string;
  location?: string;
  results_wanted?: number;
  distance?: number;
  is_remote?: boolean;
  job_type?: string;
  easy_apply?: boolean;
  hours_old?: number;
  country_indeed?: string;
  linkedin_fetch_description?: boolean;
  proxies?: string[];
};

export type JobSpyResultRow = {
  company: string;
  role: string;
  locations: string[];
  url: string;
  jobUrlDirect: string | null;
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
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  salaryInterval: string | null;
  description: string | null;
  lat: number | null;
  lng: number | null;
  locationLabel: string | null;
};

const SCRIPT_PATH = path.join(process.cwd(), "scripts", "jobspy_search.py");

/**
 * Runs scripts/jobspy_search.py, which wraps the open-source JobSpy library
 * (https://github.com/speedyapply/JobSpy) to pull public job board listings.
 * Read-only: no login, no scraping of authenticated pages, no form submission.
 */
export function runJobSpySearch(
  params: JobSpySearchParams,
  timeoutMs = 120_000
): Promise<JobSpyResultRow[]> {
  return new Promise((resolve, reject) => {
    const child = spawn("python3", [SCRIPT_PATH], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("JobSpy search timed out"));
    }, timeoutMs);

    child.stdout.on("data", (chunk) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk) => (stderr += chunk.toString()));

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      let parsed: { results?: JobSpyResultRow[]; error?: string } | null = null;
      try {
        parsed = JSON.parse(stdout);
      } catch {
        // fall through to error handling below
      }

      if (parsed?.error) {
        reject(new Error(parsed.error));
        return;
      }
      if (code !== 0 || !parsed) {
        reject(
          new Error(
            stderr.trim() ||
              "JobSpy search failed. Make sure `pip install -r scripts/requirements.txt` has been run."
          )
        );
        return;
      }
      resolve(parsed.results ?? []);
    });

    child.stdin.write(JSON.stringify(params));
    child.stdin.end();
  });
}
