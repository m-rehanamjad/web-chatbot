"use client";

import { ArrowUpRight, Bug, Droplets, FlaskConical, Tractor, Wheat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TOPICS, type TopicKey } from "@/lib/content";
import { askQuestion } from "@/lib/askEvent";

// Icon + colors for each topic card
const STYLE: Record<TopicKey, { icon: LucideIcon; tint: string }> = {
  crops: { icon: Wheat, tint: "bg-wheat/25 text-soil" },
  fertilizers: { icon: FlaskConical, tint: "bg-forest-100 text-forest-700" },
  irrigation: { icon: Droplets, tint: "bg-sky-100 text-sky-700" },
  pests: { icon: Bug, tint: "bg-rose-100 text-rose-700" },
  modern: { icon: Tractor, tint: "bg-lime/30 text-forest-800" },
};

export default function Topics() {
  return (
    <section id="topics" className="bg-dots scroll-mt-16 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-forest-500">What you can ask</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-forest-900 sm:text-4xl">
            Help for every stage of farming
          </h2>
          <p className="mt-4 text-lg text-forest-900/65">
            Tap a topic to ask the assistant right away.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TOPICS.map((t, i) => {
            const { icon: Icon, tint } = STYLE[t.key];
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => askQuestion(t.question)}
                style={{ animationDelay: `${i * 70}ms` }}
                className="group animate-fade-up flex flex-col rounded-3xl border border-forest-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-forest-300 hover:shadow-xl hover:shadow-forest-900/10"
              >
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tint}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-forest-900">{t.title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-forest-900/60">{t.description}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-forest-600">
                  Ask about this
                  <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
