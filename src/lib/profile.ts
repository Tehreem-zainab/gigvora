import { promises as fs } from "fs";
import path from "path";
import { Profile, emptyProfile } from "./types";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const PROFILE_PATH = path.join(DATA_DIR, "profile.json");

export async function getProfile(): Promise<Profile> {
  try {
    const raw = await fs.readFile(PROFILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<Profile>;
    return { ...emptyProfile, ...parsed };
  } catch {
    return { ...emptyProfile };
  }
}

export async function saveProfile(input: Partial<Profile>): Promise<Profile> {
  const clean: Profile = {
    name: (input.name ?? "").toString().trim(),
    skills: (input.skills ?? "").toString().trim(),
    hourlyRate: (input.hourlyRate ?? "").toString().trim(),
    bio: (input.bio ?? "").toString().trim(),
    portfolioLinks: (input.portfolioLinks ?? "").toString().trim(),
  };
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(PROFILE_PATH, JSON.stringify(clean, null, 2), "utf-8");
  return clean;
}
