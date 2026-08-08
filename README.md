# Internship Tracker

A personal internship application management platform for the **Summer 2027** and
**Fall 2026** (part-time / school-year) search, built with Next.js, TailwindCSS,
shadcn/ui, MUI, and Prisma + SQLite.

## Features

- **Dashboard** — pipeline stats, category/status/term breakdowns
- **Map** — every internship plotted by location (Leaflet + OpenStreetMap)
- **Kanban board** — drag-and-drop application pipeline (Wishlist → Applied → OA →
  Interview → Offer / Rejected)
- **Sheets & Workbooks** — a spreadsheet-style workbook per role category (Software,
  AI/ML/Data, Hardware, Product, Quant), with sheets split by term
- **Source repo tracking** — every posting is tagged with the GitHub repo(s) it was
  found in, sortable/filterable everywhere; postings cross-posted across multiple
  repos are deduplicated into a single entry with all sources kept for provenance
- **Live job search** — search LinkedIn, Indeed, Glassdoor, ZipRecruiter, Google
  Jobs, Bayt, Naukri, and Bdjobs on demand via
  [JobSpy](https://github.com/speedyapply/JobSpy) (read-only public listings, no
  login), with results deduped and dropped straight into the tracker complete
  with salary data and the full job description (used to sharpen generated
  resumes/cover letters). Search history is recorded on the Job Search page.
- **Resume / cover letter / company research / project-gap generation** — four
  one-click generators on every posting (also available as quick actions
  straight from Job Search results), all running through your locally
  logged-in **Claude Code CLI session** (`claude -p ...`), not the Anthropic
  API, so no API key is required. "Recommend projects to fill gaps" diffs the
  posting's requirements against your master resume and suggests specific,
  scoped projects to close what's missing.
- **Personal Info** — contact details (incl. LinkedIn/GitHub/portfolio) and
  master resume, editable by hand, **inferred automatically from a pasted or
  uploaded cover letter** (or any document — extracted fields are shown for
  review before you apply them), or **uploaded directly** as a .pdf/.docx/.txt
  resume file
- **Settings** — custom resume/cover-letter generation rules and an
  **OPT/CPT sponsorship filter** that hides roles globally based on your
  work-authorization needs

## Data source

Seed data (`prisma/seed-data.json`) is a snapshot of active **Summer 2027** and
**Fall 2026** listings pulled from four community-maintained GitHub repos:

- [SimplifyJobs/Summer2026-Internships](https://github.com/SimplifyJobs/Summer2026-Internships) (Pitt CSC & Simplify)
- [pittcsc/Summer2026-Internships](https://github.com/pittcsc/Summer2026-Internships) — largely mirrors Simplify's feed
- [vanshb03/Summer2026-Internships](https://github.com/vanshb03/Summer2026-Internships) — independently curated, smaller
- [dreamworkhq/Tech-Internships-2027](https://github.com/dreamworkhq/Tech-Internships-2027) — aggregator site export

Postings are heavily cross-posted between these repos (pittcsc alone shares ~76%
of its listings with Simplify by exact URL). The importer dedupes in two passes —
first by exact application URL, then by a fuzzy (company, role, location) match
for repos that redirect through their own URLs — and keeps every repo a posting
was found in for provenance (`sourceRepo` / `sourceRepos`, visible and
sortable/filterable throughout the app). Locations are geocoded from a static
city lookup table. Since it's a point-in-time snapshot, refresh it by re-running
`scripts/fetch-seed-data.py` against fresh clones (instructions in the script's
header) and re-seeding.

## Getting started

```bash
npm install
pip install -r scripts/requirements.txt   # for live job search (JobSpy)
cp .env.example .env
npx prisma migrate deploy   # create prisma/dev.db
npm run db:seed             # load seed-data.json
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/dashboard`.

Generation buttons (resume, cover letter, company info) shell out to the `claude`
CLI on the machine running the server, so make sure it's installed and you're
logged in (`claude` with no args, or `claude auth login`) before using them.

The Job Search page (`/search`) shells out to `python3` + the `jobspy` package
(`pip install -r scripts/requirements.txt`) to pull live listings — no LinkedIn
login or scraping of authenticated pages involved, just public search results.
LinkedIn specifically rate-limits unauthenticated scraping after roughly 10
pages from one IP; the search form has an Advanced section for proxies if you
hit that.

## Tech stack

- Next.js 15 (App Router) + React 18 + TypeScript
- TailwindCSS v4 + shadcn/ui (Base UI primitives) + MUI (DataGrid, charts via Recharts)
- Prisma + SQLite
- dnd-kit (kanban drag-and-drop), react-leaflet (map)
