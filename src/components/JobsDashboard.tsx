"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Job } from "@/lib/types";
import { JobCard } from "@/components/JobCard";

type Props = {
  profileComplete: boolean;
  profileName: string;
  initialJobs: Job[];
  initialError: string;
};

export function JobsDashboard({
  profileComplete,
  profileName,
  initialJobs,
  initialError,
}: Props) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    initialError ? "error" : "ready"
  );
  const [error, setError] = useState(initialError);

  const refresh = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/jobs", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load jobs.");
      setJobs(data.jobs as Job[]);
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs.");
      setStatus("error");
    }
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {profileName ? `Welcome back, ${profileName}` : "Job feed"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Freelance content-writing jobs, most recent first. Generate a
            tailored proposal with one click.
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={status === "loading"}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
        >
          {status === "loading" ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {!profileComplete && (
        <div className="mt-6 flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Complete your profile so proposals are personalized to your skills.
          </span>
          <Link
            href="/profile"
            className="inline-flex w-fit items-center justify-center rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700"
          >
            Set up profile
          </Link>
        </div>
      )}

      <div className="mt-6">
        {status === "loading" && (
          <div className="grid gap-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-800">{error}</p>
            <button
              onClick={refresh}
              className="mt-3 inline-flex items-center justify-center rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ready" && jobs.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h2 className="text-base font-semibold text-slate-800">
              No new jobs yet
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              When new rows are added to your Google Sheet, they&apos;ll appear
              here. Hit refresh to check again.
            </p>
          </div>
        )}

        {status === "ready" && jobs.length > 0 && (
          <div className="grid gap-4">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                profileComplete={profileComplete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
