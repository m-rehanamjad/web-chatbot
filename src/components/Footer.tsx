import { Sprout } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-forest-100 bg-cream">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-forest-900/55 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-lime to-forest-400">
            <Sprout className="h-4 w-4 text-forest-900" />
          </span>
          <span className="font-display text-base font-semibold text-forest-900">AgriAssist</span>
        </div>
        <p className="text-center">
          Made for farmers and agriculture students · Powered by Google Gemini
        </p>
        <p>© AgriAssist</p>
      </div>
    </footer>
  );
}
