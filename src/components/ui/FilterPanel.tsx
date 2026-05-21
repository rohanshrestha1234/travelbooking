"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, RotateCcw, Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export default function FilterPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchQuery = searchParams.get("search") || "";
  const difficulty = searchParams.get("difficulty") || "";
  const maxPrice = searchParams.get("price") || "";

  // Local state for debounced search input
  const [searchVal, setSearchVal] = useState(searchQuery);

  // Sync state if searchQuery changes from outside (e.g. clear filters)
  useEffect(() => {
    setSearchVal(searchQuery);
  }, [searchQuery]);

  const updateFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Debounce the search input updates to the router
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchVal !== searchQuery) {
        updateFilters({ search: searchVal });
      }
    }, 350); // 350ms debounce
    return () => clearTimeout(handler);
  }, [searchVal, searchQuery]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
  };

  const handleDifficultySelect = (diff: string) => {
    updateFilters({ difficulty: difficulty === diff ? null : diff });
  };

  const handlePriceSelect = (price: string) => {
    updateFilters({ price: maxPrice === price ? null : price });
  };

  const clearAllFilters = () => {
    router.push(pathname, { scroll: false });
  };

  const hasActiveFilters = searchQuery || difficulty || maxPrice;

  return (
    <div className="w-full bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm premium-glow mb-8 transition-all duration-300">
      <div className="flex items-center gap-2 mb-6">
        <SlidersHorizontal className="h-5 w-5 text-indigo-500" />
        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Filter Expeditions</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Search Input */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Search Destinations
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="e.g. Everest, Peru, Alps..."
              value={searchVal}
              onChange={handleSearchChange}
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
            />
            <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-zinc-400" />
          </div>
        </div>

        {/* Difficulty Filter */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Difficulty Level
          </label>
          <div className="flex gap-1.5 flex-wrap">
            {["Easy", "Moderate", "Strenuous"].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => handleDifficultySelect(diff)}
                className={cn(
                  "px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-all duration-200 cursor-pointer",
                  difficulty === diff
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/10"
                    : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                )}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Price Ranges */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Max Budget (USD)
          </label>
          <div className="flex gap-1.5 flex-wrap">
            {[
              { label: "< $500", value: "500" },
              { label: "< $1000", value: "1000" },
              { label: "< $1500", value: "1500" },
              { label: "$1500+", value: "9999" },
            ].map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => handlePriceSelect(p.value)}
                className={cn(
                  "px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-all duration-200 cursor-pointer",
                  maxPrice === p.value
                    ? "bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-600/10"
                    : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            Active filters will narrow down discovery results.
          </span>
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
