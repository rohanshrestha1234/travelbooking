"use client";

import { useState } from "react";
import { ChevronDown, Calendar, Eye, Hourglass, Mountain } from "lucide-react";
import { cn } from "@/lib/utils";
import { ItineraryDay } from "@/lib/db-mock";

interface ItineraryProps {
  itinerary: ItineraryDay[];
}

export default function Itinerary({ itinerary }: ItineraryProps) {
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({
    1: true, // Expand first day by default
  });

  const toggleDay = (dayNum: number) => {
    setExpandedDays((prev) => ({
      ...prev,
      [dayNum]: !prev[dayNum],
    }));
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-6">
        <Mountain className="h-5 w-5 text-indigo-500" />
        <h2 className="text-xl font-bold text-zinc-950 dark:text-white">Day-by-Day Trail Guide</h2>
      </div>

      <div className="relative pl-6 border-l-2 border-dashed border-zinc-200 dark:border-zinc-800 ml-4 space-y-6">
        {itinerary.map((day) => {
          const isExpanded = !!expandedDays[day.day];

          return (
            <div key={day.day} className="relative group">
              {/* Timeline Bullet Node */}
              <button
                onClick={() => toggleDay(day.day)}
                type="button"
                className={cn(
                  "absolute -left-10 top-0.5 flex h-7.5 w-7.5 items-center justify-center rounded-full text-xs font-bold border transition-all duration-300 cursor-pointer shadow-sm",
                  isExpanded
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-indigo-500/20"
                    : "bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 group-hover:border-indigo-400"
                )}
              >
                {day.day}
              </button>

              {/* Accordion Card */}
              <div
                className={cn(
                  "border rounded-xl bg-white dark:bg-zinc-950 shadow-sm transition-all duration-300",
                  isExpanded
                    ? "border-indigo-200 dark:border-indigo-850/60 premium-glow"
                    : "border-zinc-200/60 dark:border-zinc-800/60 hover:border-zinc-300 dark:hover:border-zinc-700"
                )}
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleDay(day.day)}
                  className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 pr-4">
                    <span className="text-base font-bold text-zinc-900 dark:text-white">
                      {day.title}
                    </span>
                    
                    {/* Meta stats badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-800/40">
                        <Mountain className="h-3 w-3 text-indigo-500" />
                        Altitude: {day.elevation}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-800/40">
                        <Hourglass className="h-3 w-3 text-emerald-500" />
                        Hike: {day.hours} hrs
                      </span>
                    </div>
                  </div>
                  
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 text-zinc-400 transition-transform duration-350 shrink-0",
                      isExpanded ? "rotate-180 text-indigo-500" : ""
                    )}
                  />
                </button>

                {/* Accordion Body */}
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-in-out",
                    isExpanded ? "grid-rows-[1fr] opacity-100 border-t border-zinc-100 dark:border-zinc-900" : "grid-rows-[0fr] opacity-0 overflow-hidden"
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="p-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {day.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
