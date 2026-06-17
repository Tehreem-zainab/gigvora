import { NextResponse } from "next/server";
import { getProfile } from "@/lib/profile";
import { generateProposal } from "@/lib/gemini";
import { Job, isProfileComplete } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { job?: Job };
  try {
    body = (await request.json()) as { job?: Job };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const job = body.job;
  if (!job || (!job.title && !job.description)) {
    return NextResponse.json(
      { error: "A job with a title or description is required." },
      { status: 400 }
    );
  }

  const profile = await getProfile();
  if (!isProfileComplete(profile)) {
    return NextResponse.json(
      { error: "Please complete your profile (name and skills) first." },
      { status: 400 }
    );
  }

  try {
    const proposal = await generateProposal(profile, job);
    return NextResponse.json({ proposal });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate proposal.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
