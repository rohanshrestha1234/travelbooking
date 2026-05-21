import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTrekBySlug } from "@/lib/db-mock";
import Itinerary from "@/components/ui/Itinerary";
import ElevationProfile from "@/components/ui/ElevationProfile";
import BookingSidebar from "@/components/BookingSidebar";
import { ChevronRight, Home, Compass, Award, Clock, Users, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function TrekDetailPage({ params }: PageProps) {
  // Await params prop in Next.js App Router
  const { slug } = await params;
  const trek = await getTrekBySlug(slug);

  if (!trek) {
    notFound();
  }

  // Difficulty badge colors
  const difficultyStyles = {
    Easy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    Moderate: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    Strenuous: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  };

  return (
    <div className="flex flex-col flex-1 pb-16 bg-zinc-50 dark:bg-black">
      {/* 1. Breadcrumbs Navigation */}
      <div className="bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-3.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            <Link href="/" className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              <Home className="h-3.5 w-3.5" /> Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-700" />
            <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Trails
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-700" />
            <span className="text-zinc-800 dark:text-zinc-200 truncate max-w-[180px] sm:max-w-none">
              {trek.name}
            </span>
          </nav>
        </div>
      </div>

      {/* 2. Hero Visual Showcase */}
      <section className="relative w-full aspect-[21/9] md:aspect-[3/1] min-h-[300px] overflow-hidden bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <Image
          src={trek.image}
          alt={trek.name}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-85 dark:opacity-75"
        />
        {/* Dark overlay for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        
        {/* Banner details */}
        <div className="absolute bottom-0 inset-x-0 pb-10 pt-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col items-start gap-4">
            {/* Badges */}
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "px-3.5 py-1 rounded-full text-xs font-bold border backdrop-blur-md shadow-sm",
                  difficultyStyles[trek.difficulty]
                )}
              >
                {trek.difficulty}
              </span>
              <span className="bg-white/10 dark:bg-zinc-900/40 text-white backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-semibold border border-white/20">
                {trek.region}
              </span>
            </div>
            
            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm max-w-4xl">
              {trek.name}
            </h1>
          </div>
        </div>
      </section>

      {/* 3. Detailed Information Grid */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns (Span 2) - Route Information */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Description section */}
            <section className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-zinc-950 dark:text-white mb-4">
                About this Expedition
              </h2>
              <p className="text-zinc-650 dark:text-zinc-400 text-sm sm:text-base leading-relaxed mb-6">
                {trek.longDescription}
              </p>

              {/* Core parameter boxes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-zinc-100 dark:border-zinc-900">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-indigo-500" /> Duration
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">{trek.duration} Days</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1 flex items-center gap-1">
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" /> Max Altitude
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">{trek.elevationGain}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-indigo-500" /> Group Size
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">Max {trek.maxGroupSize} spots</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1 flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-amber-500" /> Base Price
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">${trek.price} / pp</span>
                </div>
              </div>
            </section>

            {/* Highlights section */}
            <section className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-zinc-950 dark:text-white mb-5">
                Expedition Highlights
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {trek.highlights.map((highlight, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium">
                      {highlight}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Elevation Profile Chart */}
            <section className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 md:p-8 shadow-sm">
              <ElevationProfile itinerary={trek.itinerary} />
            </section>

            {/* Itinerary Timeline */}
            <section className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 md:p-8 shadow-sm">
              <Itinerary itinerary={trek.itinerary} />
            </section>

          </div>

          {/* Right Column (Span 1) - Booking Sidebar Selector */}
          <div className="lg:col-span-1">
            <BookingSidebar trek={trek} />
          </div>

        </div>
      </div>
    </div>
  );
}
