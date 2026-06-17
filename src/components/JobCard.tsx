"use client";

import Link from "next/link";
import { useState } from "react";
import { Job } from "@/lib/types";

type Props = {
  job: Job;
  profileComplete: boolean;
};

export function JobCard({ job, profileComplete }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [proposal, setProposal] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function generate() {
    setLoading(true);
    setError("");
    setOpen(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate proposal.");
      setProposal(data.proposal as string);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate proposal."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(proposal);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Could not copy to clipboard.");
    }
  }

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            {job.title || "Untitled job"}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            {job.platform && <span className="font-medium">{job.platform}</span>}
            {job.clientCountry && (
              <>
                <span aria-hidden>·</span>
                <span>{job.clientCountry}</span>
              </>
            )}
            {job.dateFound && (
              <>
                <span aria-hidden>·</span>
                <span>{job.dateFound}</span>
              </>
            )}
          </div>
        </div>
        {job.budget && (
          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {job.budget}
          </span>
        )}
      </div>

      {job.nicheTag && (
        <span className="mt-3 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          {job.nicheTag}
        </span>
      )}

      {job.description && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {job.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={generate}
          disabled={loading || !profileComplete}
          title={
            profileComplete
              ? undefined
              : "Complete your profile to generate proposals"
          }
          className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-indigo-600 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating…" : "Generate proposal"}
        </button>
        {job.jobLink && (
          <Link
            href={job.jobLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center justify-center rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            View posting
          </Link>
        )}
      </div>

      {open && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          {loading && (
            <p className="text-sm text-slate-500">
              Drafting a tailored proposal…
            </p>
          )}

          {!loading && error && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                onClick={generate}
                className="w-fit rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && proposal && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Proposal draft (editable)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={generate}
                    className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
                  >
                    Regenerate
                  </button>
                  <button
                    onClick={copy}
                    className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    {copied ? "Copied!" : "Copy to clipboard"}
                  </button>
                </div>
              </div>
              <textarea
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
                rows={9}
                className="w-full resize-y rounded-md border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              <p className="text-xs text-slate-400">
                {proposal.trim().split(/\s+/).filter(Boolean).length} words ·
                review and edit before sending.
              </p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
