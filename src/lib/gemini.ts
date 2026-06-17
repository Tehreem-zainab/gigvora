import { Job, Profile } from "./types";

const DEFAULT_MODEL = "gemini-2.5-flash";

function buildPrompt(profile: Profile, job: Job): string {
  const portfolio = profile.portfolioLinks
    ? `Portfolio: ${profile.portfolioLinks}`
    : "Portfolio: (none provided)";
  const rate = profile.hourlyRate
    ? `Typical rate: ${profile.hourlyRate}`
    : "Typical rate: (not specified)";

  return [
    "You are an expert freelance content writer crafting a job proposal.",
    "Write a personalized proposal draft of 150-200 words that the freelancer can review, lightly edit, and send.",
    "",
    "Requirements:",
    "- Write in the first person as the freelancer.",
    "- Reference the freelancer's most relevant skills and explicitly match them to this job's needs.",
    "- Sound warm, confident, and professional — not generic or robotic.",
    "- Open with a hook tied to the client's specific need (not 'Dear Sir/Madam').",
    "- Do NOT invent facts, fake metrics, or use placeholders like [Name] or [link].",
    "- Output only the proposal text, no preamble, headings, or sign-off contact details.",
    "",
    "=== FREELANCER PROFILE ===",
    `Name: ${profile.name || "(not provided)"}`,
    `Skills: ${profile.skills || "(not provided)"}`,
    rate,
    `Bio: ${profile.bio || "(not provided)"}`,
    portfolio,
    "",
    "=== JOB POSTING ===",
    `Title: ${job.title || "(untitled)"}`,
    `Platform: ${job.platform || "(unknown)"}`,
    `Budget: ${job.budget || "(unspecified)"}`,
    `Client country: ${job.clientCountry || "(unknown)"}`,
    `Niche/Category: ${job.nicheTag || "(unspecified)"}`,
    "Description:",
    job.description || "(no description provided)",
  ].join("\n");
}

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    finishReason?: string;
  }[];
  promptFeedback?: { blockReason?: string };
};

export async function generateProposal(
  profile: Profile,
  job: Job
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt(profile, job) }] }],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 1024,
        // Disable "thinking" so the token budget goes to the proposal itself.
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Gemini request failed (${res.status}). ${detail.slice(0, 300)}`
    );
  }

  const data = (await res.json()) as GeminiResponse;
  if (data.promptFeedback?.blockReason) {
    throw new Error(
      `Gemini blocked the request: ${data.promptFeedback.blockReason}`
    );
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned an empty response. Please try again.");
  }
  return text;
}
