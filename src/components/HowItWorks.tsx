import { Globe, MessageCircleQuestion, Sprout } from "lucide-react";

const STEPS = [
  {
    icon: MessageCircleQuestion,
    title: "Ask your question",
    text: "Type or speak in simple words, in your own language.",
  },
  {
    icon: Globe,
    title: "AI searches the web",
    text: "AgriAssist looks up current agriculture information online.",
  },
  {
    icon: Sprout,
    title: "Get clear advice",
    text: "Receive short, practical steps with links to the sources.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-forest-50 pb-20 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest-900 px-6 py-12 text-white sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-lime/15 blur-3xl" />
          <h2 className="relative font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            How it works
          </h2>
          <div className="relative mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-forest-900">
                    <s.icon className="h-6 w-6" />
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-lime/80">Step {i + 1}</p>
                  <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/65">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
