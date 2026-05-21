import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getTrekById } from "@/lib/db-mock";
import BookingForm from "@/components/BookingForm";
import { ChevronRight, Landmark, ShieldCheck, Compass } from "lucide-react";

interface PageProps {
  params: Promise<{
    trekId: string;
  }>;
  searchParams: Promise<{
    date?: string;
    slots?: string;
  }>;
}

export default async function CheckoutPage({ params, searchParams }: PageProps) {
  // Await params and searchParams for Next.js App Router rules
  const { trekId } = await params;
  const query = await searchParams;

  const date = query.date || "";
  const slotsStr = query.slots || "1";
  const slotsCount = parseInt(slotsStr, 10) || 1;

  if (!trekId || !date) {
    redirect("/");
  }

  // Load trek details
  const trek = await getTrekById(trekId);
  if (!trek) {
    notFound();
  }

  // Double-verify that the date is actually configured
  const dateObj = trek.dates.find((d) => d.date === date);
  if (!dateObj) {
    notFound();
  }

  return (
    <div className="flex flex-col flex-1 pb-16 bg-zinc-50 dark:bg-black">
      {/* Checkout Progress Steps */}
      <section className="bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-4 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-500" /> Secure Checkout
          </h1>

          {/* Stepper tracker */}
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400 select-none">
            <Link href={`/treks/${trek.slug}`} className="hover:text-zinc-650 transition-colors">
              1. Select Date
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">
              2. Traveler Details
            </span>
            <ChevronRight className="h-4 w-4" />
            <span>
              3. Confirmed
            </span>
          </div>
        </div>
      </section>

      {/* Main Form container */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        <BookingForm trek={trek} selectedDate={date} slotsCount={slotsCount} />
      </div>
    </div>
  );
}
