import { Heart, Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full border-t border-zinc-200/60 dark:border-zinc-800/40 bg-zinc-50 dark:bg-zinc-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left Side */}
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <span>&copy; {new Date().getFullYear()} ApexTrek Expeditions. All rights reserved.</span>
        </div>

        {/* Middle: Brand Core values / Seals */}
        <div className="flex items-center gap-4 text-xs text-zinc-400 dark:text-zinc-500">
          <span className="flex items-center gap-1">
            <Shield className="h-3.5 w-3.5 text-emerald-500" /> Safe Travels Approved
          </span>
          <span>&bull;</span>
          <span>Leave No Trace Partner</span>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
          <span>Crafted for explorers with</span>
          <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500 animate-pulse" />
        </div>
      </div>
    </footer>
  );
}
