// Talks to the Google Gemini API.
//
// Strategy:
//   1. Ask Gemini WITH its built-in Google Search tool (live, cited answers).
//   2. If Google Search isn't available on this API key (quota / plan), do our
//      own free web lookup and give those results to Gemini as context.
//   3. Try several models in order, so a busy model doesn't break the chat.

import type { ChatResponse, Role, Source } from "./types";
import { searchWeb } from "./webSearch";

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// Tried from first to last until one answers.
const MODELS = [
  "gemini-3-flash-preview",
  "gemini-3.6-flash",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
];

// Models that just said "too busy" are skipped for a short while so the
// farmer doesn't wait for a model that is likely to fail again.
const busyUntil = new Map<string, number>();
const BUSY_COOLDOWN_MS = 2 * 60 * 1000;

function modelsInOrder(): string[] {
  const now = Date.now();
  const ready = MODELS.filter((m) => (busyUntil.get(m) ?? 0) <= now);
  const busy = MODELS.filter((m) => (busyUntil.get(m) ?? 0) > now);
  return [...ready, ...busy]; // busy ones are still tried, just last
}

const SYSTEM_PROMPT = `You are "AgriAssist", a friendly agriculture expert helping farmers and agriculture students.

Topics you help with: crops and crop selection, soil, fertilizers and their usage, irrigation and watering, pests and plant diseases, weeds, harvesting and storage, livestock basics, and modern farming techniques (drip irrigation, precision farming, greenhouses, hydroponics, organic farming).

How to answer:
- Go straight to the answer: do not start with greetings or introduce yourself (except when the user only says hello).
- Use simple, clear words. Many users are farmers with limited technical knowledge. Explain any technical term in a few words.
- Keep it practical: give quantities, timings, and step-by-step actions when useful.
- Format with short paragraphs, bullet points, and **bold** key facts. Use a small table only when comparing things.
- Keep answers focused (usually 120-250 words) unless the user asks for detail.
- Mention that exact amounts depend on soil testing, local climate and variety, and suggest the local agriculture extension office when it matters.
- For pesticides, always add a short safety note (protective gear, label dose, waiting period before harvest). Prefer integrated pest management (IPM) and safer options first.
- If web search results are provided, use them and stay accurate. Do not invent statistics.
- Reply in the same language the user writes in.
- If a question is not about agriculture, politely say you specialise in farming and offer a related farming topic.`;

type GeminiContent = { role: "user" | "model"; parts: { text: string }[] };

interface GeminiResult {
  text: string;
  sources: Source[];
}

class GeminiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

// If Google Search fails because of quota, skip it for a while to keep replies fast.
let googleSearchBlockedUntil = 0;

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new GeminiError(
      "GEMINI_API_KEY is missing. Add it to the .env.local file and restart the server.",
      500,
    );
  }
  return key;
}

async function callGemini(
  model: string,
  contents: GeminiContent[],
  useGoogleSearch: boolean,
): Promise<GeminiResult> {
  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: { temperature: 0.6, maxOutputTokens: 2048 },
  };
  if (useGoogleSearch) body.tools = [{ google_search: {} }];

  const res = await fetch(`${API_BASE}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": getApiKey() },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new GeminiError(data?.error?.message ?? `Gemini error ${res.status}`, res.status);
  }

  const candidate = data?.candidates?.[0];
  // Skip "thought" parts some models return; keep only the final answer text.
  const text: string = (candidate?.content?.parts ?? [])
    .filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought)
    .map((p: { text: string }) => p.text)
    .join("")
    .trim();

  if (!text) throw new GeminiError("The AI returned an empty answer.", 502);

  const chunks = candidate?.groundingMetadata?.groundingChunks ?? [];
  const sources: Source[] = chunks
    .filter((c: { web?: { uri?: string } }) => c.web?.uri)
    .map((c: { web: { uri: string; title?: string } }) => ({
      title: c.web.title ?? "Source",
      url: c.web.uri,
    }));

  return { text, sources: dedupeSources(sources) };
}

function dedupeSources(sources: Source[]): Source[] {
  const seen = new Set<string>();
  return sources.filter((s) => (seen.has(s.url) ? false : (seen.add(s.url), true))).slice(0, 5);
}

/** Try each model in order; move on when a model is busy or unavailable. */
async function callWithFallback(
  contents: GeminiContent[],
  useGoogleSearch: boolean,
): Promise<GeminiResult> {
  let lastError: unknown;
  for (const model of modelsInOrder()) {
    try {
      return await callGemini(model, contents, useGoogleSearch);
    } catch (err) {
      lastError = err;
      const status = err instanceof GeminiError ? err.status : 0;
      console.warn(`[gemini] ${model} failed (${status || "timeout"})`);
      if (status === 503 || status === 0) busyUntil.set(model, Date.now() + BUSY_COOLDOWN_MS);
      // Quota errors with search on are about the search tool, not the model.
      if (useGoogleSearch && status === 429) throw err;
      // Bad key / bad request won't be fixed by another model.
      if (status === 400 || status === 401 || status === 403) throw err;
    }
  }
  throw lastError;
}

export async function askAgriBot(
  history: { role: Role; content: string }[],
): Promise<ChatResponse> {
  // Gemini uses "model" instead of "assistant". Keep the last 12 messages.
  const contents: GeminiContent[] = history.slice(-12).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const question = history[history.length - 1]?.content ?? "";

  // Step 1: Gemini + live Google Search.
  if (Date.now() > googleSearchBlockedUntil) {
    try {
      const result = await callWithFallback(contents, true);
      return { reply: result.text, sources: result.sources, mode: "google-search" };
    } catch (err) {
      const status = err instanceof GeminiError ? err.status : 0;
      if (status === 401) throw err;
      // Search tool not available on this key: don't retry it for 10 minutes.
      googleSearchBlockedUntil = Date.now() + 10 * 60 * 1000;
    }
  }

  // Step 2: free web lookup + Gemini.
  const results = await searchWeb(question);
  if (results.length > 0) {
    const context = results
      .map((r, i) => `[${i + 1}] ${r.title}\n${r.snippet}`)
      .join("\n\n");
    const lastIndex = contents.length - 1;
    contents[lastIndex] = {
      role: "user",
      parts: [
        {
          text:
            `Web search results (use them if relevant, ignore if not):\n\n${context}\n\n` +
            `---\nFarmer's question: ${question}`,
        },
      ],
    };
  }

  const result = await callWithFallback(contents, false);
  return {
    reply: result.text,
    sources: results.map(({ title, url }) => ({ title, url })),
    mode: results.length > 0 ? "web-lookup" : "ai-only",
  };
}

export { GeminiError };
