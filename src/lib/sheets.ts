import { Job } from "./types";

const DEFAULT_SHEET_ID = "1c7tm5rgWt2kt3Xp9ZjGPsS_axbeoekw9uWiOvlNH4t4";

function getSheetId(): string {
  return process.env.GOOGLE_SHEET_ID || DEFAULT_SHEET_ID;
}

// Minimal RFC-4180-ish CSV parser that handles quoted fields,
// escaped quotes ("") and newlines inside quotes.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char === "\r") {
      // ignore; handled by following \n
    } else {
      field += char;
    }
  }

  // flush trailing field/row
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

type Column = keyof Omit<Job, "id">;

// Match a header cell to one of our job fields using fuzzy keyword matching,
// so the app keeps working even if the sheet column titles drift slightly.
function matchColumn(header: string): Column | null {
  const h = header.toLowerCase();
  if (h.includes("date")) return "dateFound";
  if (h.includes("platform")) return "platform";
  if (h.includes("title")) return "title";
  if (h.includes("description")) return "description";
  if (h.includes("budget") || h.includes("price")) return "budget";
  if (h.includes("country")) return "clientCountry";
  if (h.includes("link") || h.includes("url")) return "jobLink";
  if (h.includes("niche") || h.includes("category") || h.includes("tag"))
    return "nicheTag";
  return null;
}

const POSITIONAL: Column[] = [
  "dateFound",
  "platform",
  "title",
  "description",
  "budget",
  "clientCountry",
  "jobLink",
  "nicheTag",
];

function buildColumnMap(header: string[]): Record<number, Column> {
  const map: Record<number, Column> = {};
  let matched = 0;
  header.forEach((cell, i) => {
    const col = matchColumn(cell);
    if (col) {
      map[i] = col;
      matched++;
    }
  });
  // Fall back to positional mapping if the header row is unusable.
  if (matched < 3) {
    POSITIONAL.forEach((col, i) => {
      map[i] = col;
    });
  }
  return map;
}

function toTimestamp(dateFound: string): number {
  const t = Date.parse(dateFound);
  return Number.isNaN(t) ? -Infinity : t;
}

async function fetchCsv(): Promise<string> {
  const id = getSheetId();
  const apiKey = process.env.GOOGLE_SHEETS_API_KEY;

  if (apiKey) {
    const range = process.env.GOOGLE_SHEET_RANGE || "A:Z";
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${encodeURIComponent(
      range
    )}?key=${apiKey}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Google Sheets API error (${res.status})`);
    }
    const data = (await res.json()) as { values?: string[][] };
    const values = data.values ?? [];
    // Re-emit as CSV so the rest of the pipeline is identical.
    return values
      .map((r) => r.map((c) => `"${(c ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
  }

  const url = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Could not read Google Sheet (${res.status})`);
  }
  return res.text();
}

function isHeaderRow(row: string[] | undefined): boolean {
  if (!row || row.length === 0) return false;
  let matched = 0;
  row.forEach((cell) => {
    if (matchColumn(cell)) {
      matched++;
    }
  });

  if (matched >= 2) {
    // If any cell contains a URL, it's a data row, not a header row
    const hasUrl = row.some((cell) => {
      const c = cell.trim().toLowerCase();
      return c.startsWith("http://") || c.startsWith("https://");
    });
    if (hasUrl) return false;

    // If the first cell looks like a date/timestamp and does not contain the word 'date'
    const firstCell = row[0].trim();
    if (
      firstCell &&
      !firstCell.toLowerCase().includes("date") &&
      !isNaN(Date.parse(firstCell))
    ) {
      return false;
    }

    return true;
  }
  return false;
}

export async function getJobs(): Promise<Job[]> {
  const csv = await fetchCsv();
  const rows = parseCsv(csv).filter((r) => r.some((c) => c.trim().length > 0));
  if (rows.length === 0) return [];

  const hasHeader = isHeaderRow(rows[0]);
  const columnMap = hasHeader ? buildColumnMap(rows[0]) : buildColumnMap([]);
  const dataRows = hasHeader ? rows.slice(1) : rows;

  const jobs = dataRows.map((cells, index) => {
    const job: Job = {
      id: `job-${index}`,
      dateFound: "",
      platform: "",
      title: "",
      description: "",
      budget: "",
      clientCountry: "",
      jobLink: "",
      nicheTag: "",
    };
    cells.forEach((value, i) => {
      const col = columnMap[i];
      if (col) job[col] = value.trim();
    });
    return { job, index };
  });

  // Drop blank rows (no title and no description).
  const filtered = jobs.filter(
    ({ job }) => job.title.length > 0 || job.description.length > 0
  );

  // Most recent first: sort by parsed date desc, tie-break by sheet order
  // (assume newer rows are appended at the bottom).
  filtered.sort((a, b) => {
    const diff = toTimestamp(b.job.dateFound) - toTimestamp(a.job.dateFound);
    if (diff !== 0) return diff;
    return b.index - a.index;
  });

  return filtered.map(({ job }) => job);
}
