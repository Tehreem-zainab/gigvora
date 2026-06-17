# Gigvora — Freelance Proposal Dashboard

A single-user web dashboard that displays freelance content-writing job listings
(sourced from a Google Sheet) and generates AI-written proposal drafts on demand
using the Google Gemini API. Built with Next.js (App Router) and Tailwind CSS.

## Features

- **Profile setup** — name, skills, hourly rate, bio, and portfolio links, saved
  persistently to a local JSON store and editable any time.
- **Job listings** — pulls rows from a connected Google Sheet (most recent first)
  and shows title, platform, budget, a description preview, and a link to the
  original posting. Empty states handled gracefully.
- **Generate proposal** — one click sends the job description plus your profile to
  Gemini and returns a tailored 150–200 word draft in an editable box with a
  "Copy to clipboard" button. No auto-submission.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables (copy `.env.example` to `.env.local`):

   ```bash
   cp .env.example .env.local
   ```

   At minimum set `GEMINI_API_KEY` (free key from
   https://aistudio.google.com/apikey). `GOOGLE_SHEET_ID` defaults to the sheet
   from the PRD; override it to point at your own sheet.

3. Run the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Google Sheet access

The job feed reads from a Google Sheet with these columns:

> Date Found · Platform · Job Title · Description · Budget / Price Range ·
> Client Country · Job Link · Niche/Category Tag

Column matching is fuzzy, so minor header wording changes still work.

By default the app reads the sheet via its public CSV export, which works for any
sheet shared as **"Anyone with the link → Viewer"** — no credentials required.
To use the official Google Sheets API instead, set `GOOGLE_SHEETS_API_KEY` (and
optionally `GOOGLE_SHEET_RANGE`).

## Environment variables

| Variable                | Required | Description                                              |
| ----------------------- | -------- | -------------------------------------------------------- |
| `GEMINI_API_KEY`        | Yes      | Google Gemini API key.                                   |
| `GEMINI_MODEL`          | No       | Gemini model (default `gemini-2.5-flash`).               |
| `GOOGLE_SHEET_ID`       | No       | Sheet ID for the job feed (defaults to the PRD sheet).   |
| `GOOGLE_SHEETS_API_KEY` | No       | Use the Sheets API instead of the public CSV export.     |
| `GOOGLE_SHEET_RANGE`    | No       | Range when using the Sheets API (default `A:Z`).         |
| `DATA_DIR`              | No       | Where the profile JSON is stored (default `./data`).     |

## Deployment

Deploys to Vercel out of the box. Set the environment variables in the Vercel
project settings.

> **Note on profile persistence:** the profile is stored as a JSON file in
> `DATA_DIR`. On serverless platforms (e.g. Vercel) the filesystem is ephemeral,
> so a profile saved there resets on redeploys/cold starts. For durable storage
> on Vercel, point `DATA_DIR` at a persistent volume or swap the store in
> `src/lib/profile.ts` for a database / KV. Local and traditional Node hosting
> persist normally.
