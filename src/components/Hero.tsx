"use client";

import { ArrowRight, Globe, Leaf, ShieldCheck, Smartphone, Sparkles, Wheat } from "lucide-react";
import { askQuestion } from "@/lib/askEvent";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-forest-950 via-forest-900 to-forest-700 pt-28 text-white sm:pt-32"
    >
      {/* Sun glow + soft light */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-wheat/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 top-40 h-80 w-80 rounded-full bg-lime/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-40 sm:px-6 sm:pb-48 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pb-56">
        {/* Left: text */}
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-lime backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> AI farming assistant · Free
          </span>

          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Grow smarter with answers{" "}
            <span className="relative whitespace-nowrap italic text-lime">
              from the field
              <svg
                viewBox="0 0 300 20"
                className="absolute -bottom-2 left-0 h-3 w-full text-wheat"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path d="M2 14 C 80 2, 200 2, 298 12" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
            Ask about crops, fertilizers, irrigation, pests and modern techniques in plain
            language. AgriAssist searches the web and replies with simple, practical advice
            for farmers and students.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#chat"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-lime px-7 py-4 text-base font-bold text-forest-900 shadow-xl shadow-lime/20 transition hover:-translate-y-0.5 hover:bg-white"
            >
              Ask a question
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
            </a>
            <a
              href="#topics"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-base font-semibold text-white transition hover:bg-white/10"
            >
              Explore topics
            </a>
          </div>

          <ul className="mt-10 grid max-w-lg grid-cols-1 gap-3 text-sm text-white/80 sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-lime" /> Web-searched answers
            </li>
            <li className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-lime" /> Works on any phone
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-lime" /> Safety-first advice
            </li>
          </ul>
        </div>

        {/* Right: chat preview card */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="animate-float rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-forest-950/50 backdrop-blur-xl sm:p-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-lime to-forest-400">
                <Leaf className="h-5 w-5 text-forest-900" />
              </span>
              <div>
                <p className="font-semibold">AgriAssist AI</p>
                <p className="flex items-center gap-1.5 text-xs text-white/60">
                  <span className="h-2 w-2 rounded-full bg-lime" /> Online · searching the web
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-lime px-4 py-2.5 font-medium text-forest-900">
                When should I plant tomatoes?
              </div>
              <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-white px-4 py-3 text-forest-900 shadow">
                Tomatoes love <b>warm weather</b> 🌞. Transplant seedlings when
                night temperatures stay above <b>10&nbsp;°C</b> and there is no frost risk.
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-600">
                    🌐 3 web sources
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => askQuestion("What is the best season to grow tomatoes?")}
              className="mt-5 flex w-full items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-left text-sm text-white/80 transition hover:bg-white/20"
            >
              Try it yourself →
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Floating badges */}
          <div className="absolute -left-4 -top-5 hidden items-center gap-2 rounded-2xl bg-wheat px-4 py-2.5 text-sm font-bold text-forest-900 shadow-xl sm:flex">
            <Wheat className="h-4 w-4 animate-sway" /> 5 farming topics
          </div>
          <div className="absolute -bottom-6 -right-2 hidden items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-forest-800 shadow-xl sm:flex">
            <Sparkles className="h-4 w-4 text-forest-500" /> Answers in seconds
          </div>
        </div>
      </div>

      {/* Rolling field landscape */}
      <svg
        className="pointer-events-none absolute bottom-0 left-0 h-40 w-full sm:h-52 lg:h-60"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 120 C 240 60, 480 70, 720 110 S 1200 170, 1440 90 L1440 240 L0 240 Z" fill="#2f8530" opacity="0.55" />
        <path d="M0 160 C 300 110, 560 130, 820 160 S 1240 190, 1440 140 L1440 240 L0 240 Z" fill="#226a26" />
        {/* crop rows */}
        <g stroke="#4fa24c" strokeWidth="3" strokeLinecap="round" opacity="0.6" fill="none">
          <path d="M0 200 C 300 160, 560 175, 820 195 S 1240 215, 1440 180" />
          <path d="M0 220 C 300 190, 560 200, 820 215 S 1240 230, 1440 205" />
        </g>
        <path d="M0 236 L1440 236 L1440 240 L0 240 Z" fill="#f6f8ef" />
        <path d="M0 230 C 360 215, 1080 215, 1440 230 L1440 240 L0 240 Z" fill="#f6f8ef" />
      </svg>
    </section>
  );
}
