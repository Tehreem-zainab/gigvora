import { NextResponse } from "next/server";
import { getProfile, saveProfile } from "@/lib/profile";
import { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const profile = await getProfile();
  return NextResponse.json({ profile });
}

export async function POST(request: Request) {
  let body: Partial<Profile>;
  try {
    body = (await request.json()) as Partial<Profile>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const profile = await saveProfile(body);
  return NextResponse.json({ profile });
}
