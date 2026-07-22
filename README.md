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
- **Resume / cover letter / company research generation** — runs entirely through
  your locally logged-in **Claude Code CLI session** (`claude -p ...`), not the
  Anthropic API, so no API key is required
- **Settings** — profile, master resume, custom resume/cover-letter generation
  rules, and an **OPT/CPT sponsorship filter** that hides roles globally based on
  your work-authorization needs

## Data source

Seed data (`prisma/seed-data.json`) is a snapshot of active **Summer 2027** and
**Fall 2026** listings from the community-maintained
[SimplifyJobs/Summer2026-Internships](https://github.com/SimplifyJobs/Summer2026-Internships)
repo (Pitt CSC & Simplify), filtered from its `.github/scripts/listings.json` feed
and geocoded from a static city lookup table. Since it's a point-in-time snapshot,
regenerate it periodically by re-running the same filtering logic against a fresh
clone of that repo (see `prisma/seed.ts` for the loader).

## Getting started

```bash
npm install
cp .env.example .env
npx prisma migrate deploy   # create prisma/dev.db
npm run db:seed             # load seed-data.json
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/dashboard`.

Generation buttons (resume, cover letter, company info) shell out to the `claude`
CLI on the machine running the server, so make sure it's installed and you're
logged in (`claude` with no args, or `claude auth login`) before using them.

## Tech stack

- Next.js 15 (App Router) + React 18 + TypeScript
- TailwindCSS v4 + shadcn/ui (Base UI primitives) + MUI (DataGrid, charts via Recharts)
- Prisma + SQLite
- dnd-kit (kanban drag-and-drop), react-leaflet (map)
