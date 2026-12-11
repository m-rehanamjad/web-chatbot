"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AlertTriangle, Check, Copy, ExternalLink, Globe, Leaf, Sparkles, User } from "lucide-react";
import type { ChatMessage as Message } from "@/lib/types";

const MODE_LABEL = {
  "google-search": { text: "Google Search", icon: Globe },
  "web-lookup": { text: "Web lookup", icon: Globe },
  "ai-only": { text: "AI knowledge", icon: Sparkles },
} as const;

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function ChatMessage({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard not available (e.g. http on mobile) — ignore */
    }
  };

  // ---------- User bubble ----------
  if (isUser) {
    return (
      <div className="flex animate-fade-up items-end justify-end gap-2.5">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-br-md bg-gradient-to-br from-forest-500 to-forest-700 px-4 py-3 text-[15px] leading-relaxed text-white shadow-md shadow-forest-700/20 sm:max-w-[75%]">
          {message.content}
        </div>
        <span className="hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-100 text-forest-700 sm:grid">
          <User className="h-4 w-4" />
        </span>
      </div>
    );
  }

  // ---------- AI bubble ----------
  const mode = message.mode ? MODE_LABEL[message.mode] : null;

  return (
    <div className="flex animate-fade-up items-start gap-2.5">
      <span
        className={`mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full ${
          message.isError ? "bg-amber-100 text-amber-700" : "bg-gradient-to-br from-lime to-forest-400 text-forest-900"
        }`}
      >
        {message.isError ? <AlertTriangle className="h-4 w-4" /> : <Leaf className="h-4 w-4" />}
      </span>

      <div className="min-w-0 max-w-[90%] sm:max-w-[80%]">
        <div
          className={`rounded-3xl rounded-tl-md border px-4 py-3.5 text-[15px] shadow-sm sm:px-5 ${
            message.isError
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-forest-100 bg-white text-forest-950"
          }`}
        >
          <div className="prose-agri break-words">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Sources found on the web */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-4 border-t border-forest-100 pt-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-forest-500">Sources</p>
              <div className="flex flex-wrap gap-1.5">
                {message.sources.map((s, i) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={s.title}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-forest-100 bg-forest-50 px-2.5 py-1 text-xs font-medium text-forest-700 transition hover:border-forest-300 hover:bg-forest-100"
                  >
                    <span className="grid h-4 w-4 place-items-center rounded-full bg-forest-500 text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="truncate">{s.title || hostname(s.url)}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer: how the answer was made + copy button */}
        {!message.isError && (
          <div className="mt-1.5 flex items-center gap-3 pl-2 text-xs text-forest-900/45">
            {mode && (
              <span className="inline-flex items-center gap-1">
                <mode.icon className="h-3.5 w-3.5" /> {mode.text}
              </span>
            )}
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 transition hover:bg-forest-100 hover:text-forest-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
