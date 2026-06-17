import { getProfile } from "@/lib/profile";
import { getJobs } from "@/lib/sheets";
import { isProfileComplete, Job } from "@/lib/types";
import { JobsDashboard } from "@/components/JobsDashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const profile = await getProfile();

  let initialJobs: Job[] = [];
  let initialError = "";
  try {
    initialJobs = await getJobs();
  } catch (error) {
    initialError =
      error instanceof Error ? error.message : "Failed to load jobs.";
  }

  return (
    <JobsDashboard
      profileComplete={isProfileComplete(profile)}
      profileName={profile.name}
      initialJobs={initialJobs}
      initialError={initialError}
    />
  );
}
