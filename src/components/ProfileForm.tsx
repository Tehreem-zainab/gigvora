"use client";

import { useState } from "react";
import { Profile } from "@/lib/types";

type Props = {
  initialProfile: Profile;
};

type Status = "idle" | "saving" | "saved" | "error";

export function ProfileForm({ initialProfile }: Props) {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  function update(field: keyof Profile, value: string) {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setStatus("idle");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setError("");
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save profile.");
      setProfile(data.profile as Profile);
      setStatus("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <Field label="Name" required>
        <input
          type="text"
          value={profile.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="Jane Doe"
          className={inputClass}
        />
      </Field>

      <Field
        label="Skills"
        required
        hint="Comma-separated, e.g. SEO blog writing, ghostwriting, website copy"
      >
        <input
          type="text"
          value={profile.skills}
          onChange={(e) => update("skills", e.target.value)}
          placeholder="SEO blog articles, website copy, ghostwriting"
          className={inputClass}
        />
      </Field>

      <Field label="Hourly rate" hint="Optional">
        <input
          type="text"
          value={profile.hourlyRate}
          onChange={(e) => update("hourlyRate", e.target.value)}
          placeholder="$45/hr"
          className={inputClass}
        />
      </Field>

      <Field label="Short bio" hint="A sentence or two about your experience">
        <textarea
          value={profile.bio}
          onChange={(e) => update("bio", e.target.value)}
          rows={4}
          placeholder="Content writer with 5+ years crafting SEO-driven articles for SaaS and lifestyle brands."
          className={`${inputClass} resize-y`}
        />
      </Field>

      <Field label="Portfolio link(s)" hint="One or more URLs">
        <input
          type="text"
          value={profile.portfolioLinks}
          onChange={(e) => update("portfolioLinks", e.target.value)}
          placeholder="https://janedoe.com, https://medium.com/@jane"
          className={inputClass}
        />
      </Field>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === "saving"}
          className="inline-flex h-10 items-center justify-center rounded-md bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
        >
          {status === "saving" ? "Saving…" : "Save profile"}
        </button>
        {status === "saved" && (
          <span className="text-sm font-medium text-emerald-600">
            Profile saved.
          </span>
        )}
        {status === "error" && (
          <span className="text-sm font-medium text-red-600">{error}</span>
        )}
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-800">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
      {children}
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </label>
  );
}
