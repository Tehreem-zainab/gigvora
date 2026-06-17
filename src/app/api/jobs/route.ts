import { NextResponse } from "next/server";
import { getJobs } from "@/lib/sheets";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const jobs = await getJobs();
    return NextResponse.json({ jobs });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load jobs.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
