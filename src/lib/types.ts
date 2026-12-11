// Shared types used by both the browser (chat UI) and the server (API route).

export type Role = "user" | "assistant";

export interface Source {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  sources?: Source[];
  /** How the answer was produced: live Google search, web lookup, or AI knowledge only. */
  mode?: "google-search" | "web-lookup" | "ai-only";
  isError?: boolean;
}

/** What the browser sends to /api/chat */
export interface ChatRequest {
  messages: { role: Role; content: string }[];
}

/** What /api/chat sends back */
export interface ChatResponse {
  reply: string;
  sources: Source[];
  mode: "google-search" | "web-lookup" | "ai-only";
}
