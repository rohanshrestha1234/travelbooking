"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createBookingAction } from "@/actions/bookings";
import { Trek } from "@/lib/db-mock";
import { ShieldCheck, Compass, Info, CreditCard, User, Landmark, HelpCircle, Heart, CheckCircle2, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingFormProps {
  trek: Trek;
  selectedDate: string;
  slotsCount: number;
}

export default function BookingForm({ trek, selectedDate, slotsCount }: BookingFormProps) {
  // Setup React 19's useActionState for form handling
  const [state, formAction, isPending] = useActionState(createBookingAction, null);

  // Credit card mockup state
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const totalCost = slotsCount * trek.price;

  if (state?.success) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-white dark:bg-zinc-950 border border-emerald-500/20 dark:border-emerald-950/40 rounded-3xl p-6 md:p-8 shadow-xl text-center premium-glow animate-fade-in">
        {/* Animated celebration icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 mb-6 border border-emerald-100 dark:border-emerald-900/30 shadow-sm relative">
          <div className="absolute inset-0 rounded-full border border-emerald-500/30 animate-ping opacity-75" />
          <CheckCircle2 className="h-10 w-10 relative z-10" />
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-950 dark:text-white tracking-tight mb-2">
          Expedition Reserved!
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-md mx-auto mb-8">
          Your spots have been booked. Our trail specialists are reviewing your medical credentials and permit applications.
        </p>

        {/* Detailed Booking Receipt */}
        <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200/50 dark:border-zinc-800/40 rounded-2xl p-5 mb-8 text-left space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-zinc-200/60 dark:border-zinc-850">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Booking Reference</span>
            <span className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              <Ticket className="h-4 w-4" /> {state.bookingId}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">Expedition</span>
              <span className="font-bold text-zinc-900 dark:text-white">{trek.name}</span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">Departure Date</span>
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {new Date(selectedDate).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">Travelers Group</span>
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {slotsCount} {slotsCount === 1 ? "Explorer" : "Explorers"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">Amount Charged</span>
              <span className="font-extrabold text-zinc-950 dark:text-white">${totalCost}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-850 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500 font-medium">
            <Info className="h-4 w-4 text-indigo-500 shrink-0" />
            <span>Permit documentation will be dispatched to your emergency contact.</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
          <Link
            href="/"
            className="w-full sm:w-auto flex h-11 items-center justify-center gap-2 px-6 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10 transition-colors cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            <span>Discover More Trails</span>
          </Link>
          <Link
            href="/admin"
            className="w-full sm:w-auto flex h-11 items-center justify-center gap-2 px-6 rounded-xl text-sm font-semibold border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <span>Agent Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* Hidden inputs to pass data-binding payload */}
      <input type="hidden" name="trekId" value={trek.id} />
      <input type="hidden" name="departureDate" value={selectedDate} />
      <input type="hidden" name="slotsBooked" value={slotsCount} />

      {/* Left side (Form details): Span 3 */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* Form error warning header */}
        {state?.message && (
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 p-4 rounded-xl text-xs font-semibold flex items-start gap-2.5">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{state.message}</span>
          </div>
        )}

        {/* Section 1: Travelers Metadata */}
        <fieldset className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 md:p-6 shadow-sm space-y-5">
          <legend className="text-base font-bold text-zinc-950 dark:text-white mb-2 px-1">
            Traveler Details
          </legend>

          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="customerName" className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Primary Explorer Name
            </label>
            <div className="relative">
              <input
                id="customerName"
                name="customerName"
                type="text"
                placeholder="e.g. John Doe"
                required
                className={cn(
                  "w-full h-11 pl-10 pr-4 rounded-xl border bg-zinc-50 dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200",
                  state?.errors?.customerName ? "border-rose-500" : "border-zinc-200 dark:border-zinc-855"
                )}
              />
              <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-zinc-400" />
            </div>
            {state?.errors?.customerName && (
              <span className="text-[10px] text-rose-500 font-semibold">{state.errors.customerName[0]}</span>
            )}
          </div>

          {/* Passport / Travel ID */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="customerPassport" className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Passport Number / National ID
            </label>
            <div className="relative">
              <input
                id="customerPassport"
                name="customerPassport"
                type="text"
                placeholder="e.g. US12345678"
                required
                className={cn(
                  "w-full h-11 pl-10 pr-4 rounded-xl border bg-zinc-50 dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200",
                  state?.errors?.customerPassport ? "border-rose-500" : "border-zinc-200 dark:border-zinc-855"
                )}
              />
              <Landmark className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-zinc-400" />
            </div>
            {state?.errors?.customerPassport && (
              <span className="text-[10px] text-rose-500 font-semibold">{state.errors.customerPassport[0]}</span>
            )}
          </div>

          {/* Emergency Contact */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="customerEmergency" className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Emergency Contact & Relationship
            </label>
            <div className="relative">
              <input
                id="customerEmergency"
                name="customerEmergency"
                type="text"
                placeholder="e.g. Jane Doe (+1-555-019-2834) - Spouse"
                required
                className={cn(
                  "w-full h-11 pl-10 pr-4 rounded-xl border bg-zinc-50 dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200",
                  state?.errors?.customerEmergency ? "border-rose-500" : "border-zinc-200 dark:border-zinc-855"
                )}
              />
              <HelpCircle className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-zinc-400" />
            </div>
            {state?.errors?.customerEmergency && (
              <span className="text-[10px] text-rose-500 font-semibold">{state.errors.customerEmergency[0]}</span>
            )}
          </div>
        </fieldset>

        {/* Section 2: Mock Payment Design Mockup */}
        <fieldset className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 md:p-6 shadow-sm space-y-6">
          <legend className="text-base font-bold text-zinc-950 dark:text-white mb-2 px-1">
            Payment Method
          </legend>

          {/* Interactive Credit Card Mockup Display */}
          <div className="relative w-full aspect-[1.586/1] max-w-[340px] mx-auto bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-700 text-white rounded-2xl p-6 shadow-lg overflow-hidden flex flex-col justify-between select-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(236,72,153,0.3),transparent_70%)]" />
            
            <div className="flex justify-between items-start relative z-10">
              <div className="h-10 w-13 bg-white/20 rounded-lg backdrop-blur-md border border-white/10 flex items-center justify-center text-xs font-bold italic">
                CHIP
              </div>
              <span className="text-sm font-extrabold uppercase tracking-widest italic opacity-85">ApexPay</span>
            </div>

            <div className="space-y-4 relative z-10">
              <span className="block font-mono text-lg md:text-xl tracking-widest truncate">
                {cardNumber ? cardNumber.replace(/(\d{4})/g, "$1 ").trim() : "•••• •••• •••• ••••"}
              </span>

              <div className="flex justify-between items-end">
                <div className="space-y-0.5 truncate pr-4">
                  <span className="block text-[8px] uppercase tracking-wider text-white/50">Cardholder</span>
                  <span className="block font-mono text-xs uppercase truncate">
                    {cardName || "Your Full Name"}
                  </span>
                </div>
                <div className="shrink-0 flex gap-4">
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-white/50">Expires</span>
                    <span className="block font-mono text-xs">{cardExpiry || "MM/YY"}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-white/50">CVV</span>
                    <span className="block font-mono text-xs">{cardCvv || "•••"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card inputs (simulated, no names to prevent default payload leaks) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Card Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="4000 1234 5678 9010"
                  maxLength={16}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                  required
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
                />
                <CreditCard className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-zinc-400" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Name on Card
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                required
                className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Expiry Date
              </label>
              <input
                type="text"
                placeholder="MM/YY"
                maxLength={5}
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                required
                className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                CVV
              </label>
              <input
                type="password"
                placeholder="•••"
                maxLength={3}
                value={cardCvv}
                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                required
                className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
              />
            </div>
          </div>
        </fieldset>

      </div>

      {/* Right side (Checkout summary card): Span 2 */}
      <div className="lg:col-span-2 space-y-6">
        <div className="sticky top-24 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-md premium-glow space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1">
              Summary
            </span>
            <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
              Booking Invoice
            </h2>
          </div>

          <div className="space-y-4 text-sm">
            {/* Trek title */}
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="block font-bold text-zinc-900 dark:text-white">{trek.name}</span>
                <span className="text-xs text-zinc-500">{trek.region}</span>
              </div>
              <span className="shrink-0 font-semibold text-zinc-700 dark:text-zinc-300">
                ${trek.price} / pp
              </span>
            </div>

            {/* Date Selection details */}
            <div className="flex justify-between py-2 border-y border-zinc-100 dark:border-zinc-900">
              <span className="text-zinc-500">Departure</span>
              <span className="font-semibold text-zinc-850 dark:text-zinc-200">
                {new Date(selectedDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>

            {/* Slots Selection */}
            <div className="flex justify-between pb-2 border-b border-zinc-100 dark:border-zinc-900">
              <span className="text-zinc-500">Travelers Group</span>
              <span className="font-semibold text-zinc-850 dark:text-zinc-200">
                {slotsCount} {slotsCount === 1 ? "Person" : "People"}
              </span>
            </div>

            {/* Live Pricing Breakdown */}
            <div className="space-y-2 pt-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Base Cost ({slotsCount} &times; ${trek.price})</span>
                <span className="text-zinc-700 dark:text-zinc-300 font-medium">${totalCost}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">National Park Permit Fees</span>
                <span className="text-emerald-500 font-bold">Included</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Climbing Guide Insurance</span>
                <span className="text-emerald-500 font-bold">Included</span>
              </div>
            </div>

            <div className="h-px bg-zinc-100 dark:bg-zinc-900 my-4" />

            {/* Absolute total */}
            <div className="flex justify-between items-baseline">
              <span className="text-base font-bold text-zinc-900 dark:text-white">Amount Due</span>
              <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                ${totalCost}
              </span>
            </div>

            {/* Secure Booking submit button */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full h-12 mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all duration-300 shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <ShieldCheck className="h-5 w-5 text-emerald-400 animate-pulse" />
              <span>{isPending ? "Validating Credentials..." : "Complete Secure Booking"}</span>
            </button>

            <div className="flex items-center gap-1.5 justify-center text-[10px] text-zinc-400 dark:text-zinc-500 pt-2">
              <span>Secure mock validation. No actual card fees charged.</span>
            </div>

          </div>
        </div>
      </div>
    </form>
  );
}
