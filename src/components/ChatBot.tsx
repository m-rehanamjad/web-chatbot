"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Globe, Leaf, Lightbulb, Mic, MicOff, RotateCcw, SendHorizontal, Sprout } from "lucide-react";
import ChatMessage from "./ChatMessage";
import { ASK_EVENT } from "@/lib/askEvent";
import { MORE_QUESTIONS, SUGGESTED_QUESTIONS } from "@/lib/content";
import type { ChatMessage as Message, ChatResponse } from "@/lib/types";

const STORAGE_KEY = "agriassist-chat";
const LOADING_STEPS = ["Searching the web…", "Reading farming sources…", "Writing a simple answer…"];

let idCounter = 0;
const newId = () => `${Date.now()}-${idCounter++}`;

// Minimal typing for the browser's built-in speech recognition (voice input).
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function ChatBot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // ---------- Load saved chat + detect voice support (browser only) ----------
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring saved chat on first load
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      /* storage unavailable — start fresh */
    }
    const w = window as unknown as Record<string, unknown>;
    setVoiceSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  // ---------- Save chat whenever it changes ----------
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* ignore */
    }
  }, [messages]);

  // ---------- Auto-scroll to the newest message ----------
  useEffect(() => {
    const el = scrollRef.current;
    if (el && (messages.length > 0 || loading)) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  // ---------- Rotate the loading text while waiting ----------
  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setLoadingStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)), 2200);
    return () => clearInterval(timer);
  }, [loading]);

  // ---------- Send a question to the API ----------
  const sendMessage = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || loading) return;

      const userMessage: Message = { id: newId(), role: "user", content: question };
      const history = [...messages.filter((m) => !m.isError), userMessage];

      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setLoading(true);
      setLoadingStep(0);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.map(({ role, content }) => ({ role, content })),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Something went wrong.");

        const answer = data as ChatResponse;
        setMessages((prev) => [
          ...prev,
          { id: newId(), role: "assistant", content: answer.reply, sources: answer.sources, mode: answer.mode },
        ]);
      } catch (err) {
        const msg =
          err instanceof TypeError
            ? "Can't reach the server. Please check your internet connection and try again."
            : err instanceof Error
              ? err.message
              : "Something went wrong.";
        setMessages((prev) => [...prev, { id: newId(), role: "assistant", content: msg, isError: true }]);
      } finally {
        setLoading(false);
        inputRef.current?.focus({ preventScroll: true });
      }
    },
    [loading, messages],
  );

  // ---------- Let other sections (hero, topic cards) ask questions ----------
  useEffect(() => {
    const handler = (e: Event) => sendMessage((e as CustomEvent<string>).detail);
    window.addEventListener(ASK_EVENT, handler);
    return () => window.removeEventListener(ASK_EVENT, handler);
  }, [sendMessage]);

  // ---------- Grow the text box as the user types ----------
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, Shift+Enter adds a new line
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  // ---------- Voice input ----------
  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const w = window as unknown as Record<string, new () => SpeechRecognitionLike>;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const clearChat = () => {
    if (loading) return;
    setMessages([]);
  };

  const isEmpty = messages.length === 0;

  return (
    <section id="chat" className="scroll-mt-16 bg-gradient-to-b from-cream to-forest-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-forest-500">AI chatbot</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-forest-900 sm:text-4xl">
            Ask AgriAssist anything
          </h2>
          <p className="mt-4 text-lg text-forest-900/65">
            Type your question in any language, or tap the mic and speak.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* ---------- Sidebar (desktop) ---------- */}
          <aside className="hidden h-[680px] flex-col gap-4 lg:flex">
            <div className="chat-scroll min-h-0 flex-1 overflow-y-auto rounded-3xl border border-forest-100 bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-bold text-forest-900">
                <Lightbulb className="h-4 w-4 text-wheat" /> Popular questions
              </p>
              <ul className="mt-3 space-y-1">
                {[...SUGGESTED_QUESTIONS, ...MORE_QUESTIONS].map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => sendMessage(q)}
                      className="w-full rounded-xl px-3 py-2 text-left text-sm text-forest-900/75 transition hover:bg-forest-50 hover:text-forest-800 disabled:opacity-50"
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-forest-700 to-forest-900 p-5 text-white shadow-lg">
              <p className="flex items-center gap-2 text-sm font-bold">
                <Sprout className="h-4 w-4 text-lime" /> Tip for better answers
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Mention your <b className="text-white">crop</b>, <b className="text-white">region</b> and{" "}
                <b className="text-white">soil type</b>. Example: “Fertilizer for wheat in clay soil in Punjab”.
              </p>
            </div>
          </aside>

          {/* ---------- Chat window ---------- */}
          <div className="flex h-[78vh] min-h-[520px] flex-col overflow-hidden rounded-[2rem] border border-forest-100 bg-white/80 shadow-2xl shadow-forest-900/10 backdrop-blur lg:h-[680px]">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-forest-100 bg-white px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-lime to-forest-400 shadow-md">
                  <Leaf className="h-5 w-5 text-forest-900" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-forest-400" />
                </span>
                <div>
                  <p className="font-bold text-forest-900">AgriAssist AI</p>
                  <p className="text-xs text-forest-900/55">{loading ? "Typing…" : "Online · ready to help"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-600 sm:inline-flex">
                  <Globe className="h-3.5 w-3.5" /> Web search on
                </span>
                {!isEmpty && (
                  <button
                    type="button"
                    onClick={clearChat}
                    disabled={loading}
                    title="Start a new chat"
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest-100 px-3 py-1.5 text-xs font-semibold text-forest-700 transition hover:bg-forest-50 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> New chat
                  </button>
                )}
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="chat-scroll flex-1 space-y-5 overflow-y-auto px-3 py-6 sm:px-6">
              {isEmpty ? (
                <div className="flex min-h-full flex-col items-center justify-center py-2 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-lime to-forest-400 shadow-lg shadow-forest-500/30">
                    <Sprout className="h-8 w-8 text-forest-900" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-forest-900">
                    Hello, farmer! 👋
                  </h3>
                  <p className="mt-2 max-w-sm text-forest-900/60">
                    I can help with crops, fertilizers, watering, pests and modern farming. Pick a
                    question or type your own.
                  </p>
                  <div className="mt-7 grid w-full max-w-xl gap-2.5 sm:grid-cols-2">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="rounded-2xl border border-forest-100 bg-white px-4 py-3.5 text-left text-sm font-medium text-forest-800 shadow-sm transition hover:-translate-y-0.5 hover:border-forest-300 hover:bg-forest-50 hover:shadow-md"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => <ChatMessage key={m.id} message={m} />)
              )}

              {/* Loading indicator */}
              {loading && (
                <div className="flex animate-fade-up items-start gap-2.5" role="status" aria-live="polite">
                  <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-lime to-forest-400">
                    <Leaf className="h-4 w-4 animate-sway text-forest-900" />
                  </span>
                  <div className="rounded-3xl rounded-tl-md border border-forest-100 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="typing-dot h-2 w-2 rounded-full bg-forest-400" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-forest-400" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-forest-400" />
                    </div>
                    <p className="mt-2 text-xs font-medium text-forest-900/55">{LOADING_STEPS[loadingStep]}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick suggestions above the input (when chatting) */}
            {!isEmpty && !loading && (
              <div className="chat-scroll flex gap-2 overflow-x-auto border-t border-forest-100/70 bg-white/70 px-3 py-2.5 sm:px-6">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="shrink-0 rounded-full border border-forest-100 bg-white px-3.5 py-1.5 text-xs font-medium text-forest-700 transition hover:border-forest-300 hover:bg-forest-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="border-t border-forest-100 bg-white p-3 sm:p-4"
            >
              <div className="flex items-end gap-2 rounded-3xl border-2 border-forest-100 bg-cream/60 p-1.5 pl-4 transition focus-within:border-forest-400 focus-within:bg-white">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={listening ? "Listening… speak now" : "Ask about crops, fertilizer, water, pests…"}
                  aria-label="Type your farming question"
                  maxLength={2000}
                  className="max-h-36 flex-1 resize-none bg-transparent py-2.5 text-base text-forest-950 outline-none placeholder:text-forest-900/40"
                />
                {voiceSupported && (
                  <button
                    type="button"
                    onClick={toggleVoice}
                    aria-label={listening ? "Stop voice input" : "Speak your question"}
                    title={listening ? "Stop" : "Speak your question"}
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${
                      listening
                        ? "animate-pulse bg-rose-500 text-white"
                        : "text-forest-600 hover:bg-forest-100"
                    }`}
                  >
                    {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send question"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest-500 to-forest-700 text-white shadow-md shadow-forest-700/30 transition hover:scale-105 disabled:scale-100 disabled:from-forest-200 disabled:to-forest-200 disabled:shadow-none sm:w-auto sm:gap-2 sm:px-5"
                >
                  <SendHorizontal className="h-5 w-5" />
                  <span className="hidden text-sm font-bold sm:inline">Send</span>
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-forest-900/40">
                AI answers may contain mistakes. Check important decisions with your local agriculture office.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
