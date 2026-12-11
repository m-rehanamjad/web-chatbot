"use client";

import { useEffect, useState } from "react";
import { Menu, Sprout, X } from "lucide-react";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#topics", label: "Topics" },
  { href: "#chat", label: "Ask AI" },
  { href: "#how", label: "How it works" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Make the navbar solid once the user scrolls past the top of the hero.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "bg-forest-900/90 shadow-lg shadow-forest-950/20 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#home" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-lime to-forest-400 shadow-md shadow-forest-950/30">
            <Sprout className="h-5 w-5 text-forest-900" strokeWidth={2.4} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-white">
            Agri<span className="text-lime">Assist</span>
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#chat"
          className="hidden rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-forest-900 shadow-md shadow-lime/20 transition hover:-translate-y-0.5 hover:bg-white md:inline-block"
        >
          Start chatting
        </a>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-xl text-white hover:bg-white/10 md:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile links */}
      {open && (
        <ul className="animate-fade-up space-y-1 border-t border-white/10 px-4 pb-5 pt-3 md:hidden">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-3 text-base font-medium text-white/90 hover:bg-white/10"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li className="pt-2">
            <a
              href="#chat"
              onClick={() => setOpen(false)}
              className="block rounded-xl bg-lime px-4 py-3 text-center font-bold text-forest-900"
            >
              Start chatting
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}
