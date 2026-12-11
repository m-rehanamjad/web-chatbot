// POST /api/chat — receives the chat history, returns the AI answer.
// The API key stays on the server; the browser never sees it.

import { askAgriBot, GeminiError } from "@/lib/gemini";
import type { ChatRequest } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  let body: ChatRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Basic validation so bad input never reaches the AI.
  const messages = (body?.messages ?? []).filter(
    (m) =>
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim().length > 0,
  );
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") {
    return Response.json({ error: "Please type a question." }, { status: 400 });
  }
  if (last.content.length > 2000) {
    return Response.json(
      { error: "Your question is too long. Please keep it under 2000 characters." },
      { status: 400 },
    );
  }

  try {
    const result = await askAgriBot(messages);
    return Response.json(result);
  } catch (err) {
    console.error("[api/chat]", err);
    const status = err instanceof GeminiError ? err.status : 500;
    const friendly =
      status === 429 || status === 503
        ? "The AI service is very busy right now. Please wait a moment and try again."
        : status === 401 || status === 403
          ? "The AI service rejected the API key. Please check GEMINI_API_KEY in .env.local."
          : "Sorry, something went wrong while getting an answer. Please try again.";
    return Response.json({ error: friendly }, { status: status >= 400 ? status : 500 });
  }
}
