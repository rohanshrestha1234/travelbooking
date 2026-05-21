"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Compass, RotateCcw, AlertTriangle } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function TrekDetailError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to a monitoring service
    console.error("Encountered route rendering failure:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center flex-grow py-24 px-4 bg-zinc-50 dark:bg-black text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 mb-6 border border-rose-100 dark:border-rose-900/30 shadow-sm animate-bounce">
        <AlertTriangle className="h-8 w-8" />
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white tracking-tight mb-3">
        Rough Patch on the Trail!
      </h1>
      
      <p className="text-zinc-500 dark:text-zinc-400 text-sm sm:text-base max-w-md leading-relaxed mb-8">
        We encountered an error loading this specific expedition. The trail could be under maintenance, or the parameters provided are out of bounds.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
        <button
          onClick={reset}
          type="button"
          className="flex h-11 items-center gap-2 px-5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10 cursor-pointer transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Try Again</span>
        </button>

        <Link
          href="/"
          className="flex h-11 items-center gap-2 px-5 rounded-xl text-sm font-semibold border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 cursor-pointer transition-colors"
        >
          <Compass className="h-4 w-4 text-indigo-500" />
          <span>Back to Trails</span>
        </Link>
      </div>
    </div>
  );
}
