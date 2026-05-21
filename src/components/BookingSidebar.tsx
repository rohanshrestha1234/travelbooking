"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Users, DollarSign, ArrowRight, ShieldCheck, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Trek } from "@/lib/db-mock";

interface BookingSidebarProps {
  trek: Trek;
}

export default function BookingSidebar({ trek }: BookingSidebarProps) {
  // Find first available date or default to first date index
  const [selectedDate, setSelectedDate] = useState<string>(
    trek.dates[0]?.date || ""
  );
  const [slotsCount, setSlotsCount] = useState<number>(1);

  const activeDateObj = trek.dates.find((d) => d.date === selectedDate);
  const slotsRemaining = activeDateObj ? activeDateObj.slotsRemaining : 0;
  const isSoldOut = slotsRemaining === 0;

  const handleIncrement = () => {
    if (slotsCount < slotsRemaining) {
      setSlotsCount((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (slotsCount > 1) {
      setSlotsCount((prev) => prev - 1);
    }
  };

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr);
    const dateObj = trek.dates.find((d) => d.date === dateStr);
    const newMax = dateObj ? dateObj.slotsRemaining : 0;
    // Reset slots count if it exceeds the new date's remaining capacity
    if (newMax === 0) {
      setSlotsCount(0);
    } else if (slotsCount > newMax || slotsCount === 0) {
      setSlotsCount(1);
    }
  };

  const totalCost = slotsCount * trek.price;

  return (
    <div className="sticky top-24 w-full bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-md premium-glow">
      <div className="mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1">
          Guaranteed Booking
        </span>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-extrabold text-zinc-950 dark:text-white">${trek.price}</span>
          <span className="text-zinc-500 dark:text-zinc-400 text-sm">/ person</span>
        </div>
      </div>

      <div className="space-y-6">
        {/* 1. Departure Date Selector */}
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-indigo-500" /> Choose Departure Date
          </span>
          <div className="flex flex-col gap-2">
            {trek.dates.map((d) => {
              const selected = d.date === selectedDate;
              const soldOut = d.slotsRemaining === 0;

              return (
                <button
                  key={d.date}
                  type="button"
                  disabled={soldOut}
                  onClick={() => handleDateSelect(d.date)}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-xl border text-sm font-medium transition-all cursor-pointer text-left",
                    soldOut
                      ? "bg-zinc-50 dark:bg-zinc-900 border-zinc-100 dark:border-zinc-900 text-zinc-400 dark:text-zinc-600 cursor-not-allowed opacity-60"
                      : selected
                      ? "bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-500 text-indigo-900 dark:text-indigo-400 premium-card-active"
                      : "bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  )}
                >
                  <span>{new Date(d.date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}</span>
                  
                  {soldOut ? (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 bg-rose-50 dark:bg-rose-950/30 px-2 py-0.5 rounded-full border border-rose-200/50 dark:border-rose-900/30">
                      Sold Out
                    </span>
                  ) : (
                    <span className={cn(
                      "text-xs px-2 py-0.5 rounded-full",
                      d.slotsRemaining <= 4 
                        ? "text-amber-600 bg-amber-50 dark:bg-amber-950/30 font-bold" 
                        : "text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-900"
                    )}>
                      {d.slotsRemaining} slots left
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Group Size (Slot) Incrementor */}
        <div className="flex flex-col gap-2.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-indigo-500" /> Travelers Count
            </span>
            {!isSoldOut && (
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                Max {slotsRemaining} for this date
              </span>
            )}
          </div>

          <div className="flex items-center justify-between p-2 h-13 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
            <button
              type="button"
              disabled={isSoldOut || slotsCount <= 1}
              onClick={handleDecrement}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-zinc-800 text-lg font-bold border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              -
            </button>
            <span className="text-base font-bold text-zinc-950 dark:text-white">
              {slotsCount} {slotsCount === 1 ? "Traveler" : "Travelers"}
            </span>
            <button
              type="button"
              disabled={isSoldOut || slotsCount >= slotsRemaining}
              onClick={handleIncrement}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-zinc-800 text-lg font-bold border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {/* 3. Cost Summary & Booking Link */}
        {!isSoldOut && (
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">Base Cost ({slotsCount} travelers)</span>
              <span className="font-semibold text-zinc-900 dark:text-white">${totalCost}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">Taxes & National Park Permits</span>
              <span className="font-semibold text-emerald-500 dark:text-emerald-400">Included</span>
            </div>
            
            <div className="h-px bg-zinc-100 dark:bg-zinc-900 my-2" />

            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-zinc-900 dark:text-white">Total price</span>
              <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">${totalCost}</span>
            </div>

            <Link
              href={`/checkout/${trek.id}?date=${selectedDate}&slots=${slotsCount}`}
              className="w-full mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all duration-300 shadow-md shadow-indigo-600/10 cursor-pointer group"
            >
              <span>Secure Booking</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}

        {isSoldOut && (
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900">
            <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl p-3.5 text-center text-rose-600 dark:text-rose-400 text-xs font-semibold">
              Departure date is fully booked. Please choose an alternative expedition date from the selector above.
            </div>
          </div>
        )}

        {/* Security badges */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-center gap-2 text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>100% Secure Checkout &bull; Free Cancellation up to 30 days before</span>
        </div>
      </div>
    </div>
  );
}
