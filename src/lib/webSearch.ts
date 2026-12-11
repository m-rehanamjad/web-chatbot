// A free, key-less web lookup used when Google Search grounding is not
// available on the Gemini API key. It searches Wikipedia and returns short
// article summaries that we pass to the AI as up-to-date context.

import type { Source } from "./types";

export interface WebResult extends Source {
  snippet: string;
}

const WIKI_API = "https://en.wikipedia.org/w/api.php";
const HEADERS = { "User-Agent": "AgriAssistChatbot/1.0 (educational project)" };

// Words that add noise to a search query ("which", "how", "best"...).
const STOP_WORDS = new Set(
  "a an the is are was were be to of for in on at by with and or how what which when where why who can could should would do does did my i we you your much many best good use using need needs get about from it this that".split(
    " ",
  ),
);

function toSearchQuery(question: string): string {
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  return words.slice(0, 8).join(" ") || question;
}

export async function searchWeb(question: string, limit = 3): Promise<WebResult[]> {
  try {
    // 1) Find the most relevant article titles.
    const searchUrl =
      `${WIKI_API}?action=query&list=search&format=json&origin=*&srlimit=${limit}` +
      `&srsearch=${encodeURIComponent(toSearchQuery(question))}`;
    const searchRes = await fetch(searchUrl, {
      headers: HEADERS,
      signal: AbortSignal.timeout(8000),
    });
    if (!searchRes.ok) return [];
    const searchData = await searchRes.json();
    const titles: string[] = (searchData?.query?.search ?? []).map(
      (r: { title: string }) => r.title,
    );
    if (titles.length === 0) return [];

    // 2) Fetch a short plain-text summary of each article.
    const extractUrl =
      `${WIKI_API}?action=query&prop=extracts&exintro=1&explaintext=1&exchars=1200` +
      `&format=json&origin=*&titles=${encodeURIComponent(titles.join("|"))}`;
    const extractRes = await fetch(extractUrl, {
      headers: HEADERS,
      signal: AbortSignal.timeout(8000),
    });
    if (!extractRes.ok) return [];
    const extractData = await extractRes.json();
    const pages = Object.values(extractData?.query?.pages ?? {}) as {
      title: string;
      extract?: string;
    }[];

    return titles
      .map((title) => pages.find((p) => p.title === title))
      .filter((p): p is { title: string; extract: string } => Boolean(p?.extract))
      .map((p) => ({
        title: p.title,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
        snippet: p.extract,
      }));
  } catch {
    // Web lookup is a "nice to have" — never break the chat because of it.
    return [];
  }
}
