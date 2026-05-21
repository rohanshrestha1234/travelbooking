import { getTreks } from "@/lib/db-mock";
import TrekCard from "@/components/ui/TrekCard";
import FilterPanel from "@/components/ui/FilterPanel";
import { Compass, AlertCircle, Mountain } from "lucide-react";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    difficulty?: string;
    price?: string;
  }>;
}

export default async function Home({ searchParams }: PageProps) {
  // Await searchParams in Next.js App Router (React 19 compliant)
  const query = await searchParams;
  
  const search = query.search?.toLowerCase() || "";
  const difficulty = query.difficulty || "";
  const price = query.price || "";

  // Load and filter treks on the server
  const allTreks = await getTreks();
  
  const filteredTreks = allTreks.filter((trek) => {
    // 1. Text Search Filter
    if (search) {
      const matchName = trek.name.toLowerCase().includes(search);
      const matchRegion = trek.region.toLowerCase().includes(search);
      const matchDesc = trek.description.toLowerCase().includes(search);
      if (!matchName && !matchRegion && !matchDesc) return false;
    }

    // 2. Difficulty Filter
    if (difficulty && trek.difficulty.toLowerCase() !== difficulty.toLowerCase()) {
      return false;
    }

    // 3. Price Filter
    if (price) {
      const maxPriceLimit = parseInt(price, 10);
      if (maxPriceLimit === 9999) {
        if (trek.price < 1500) return false; // $1500+
      } else {
        if (trek.price > maxPriceLimit) return false; // Max price upper bound
      }
    }

    return true;
  });

  return (
    <div className="flex flex-col flex-1 pb-16">
      {/* Premium Hero Section */}
      <section className="relative w-full overflow-hidden bg-zinc-950 text-white py-20 lg:py-28 px-4 sm:px-6 lg:px-8 border-b border-zinc-900 shadow-inner">
        {/* Background Gradients and Glows */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-indigo-950),transparent_50%)] opacity-80" />
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[300px] bg-emerald-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />

        <div className="relative mx-auto max-w-7xl flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-6 glow-pulse">
            <Mountain className="h-3.5 w-3.5" /> High-Altitude Expeditions
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl leading-[1.1] mb-6">
            Find Your Next <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Epic Peak</span> & Trail
          </h1>
          
          <p className="text-zinc-400 text-base sm:text-lg max-w-xl leading-relaxed mb-1">
            Hand-crafted wilderness treks curated by climbing professionals.
          </p>
          <p className="text-zinc-500 text-sm max-w-xl leading-relaxed">
            Real-time capacity allocations, route waypoint itineraries, and secure bookings.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        {/* Filter Panel */}
        <FilterPanel />

        {/* Discovery Heading */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-indigo-500" />
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {filteredTreks.length === allTreks.length
                ? "All Expeditions"
                : `Discovery Results (${filteredTreks.length})`}
            </h2>
          </div>
        </div>

        {/* Trail Grid */}
        {filteredTreks.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTreks.map((trek) => (
              <TrekCard key={trek.id} trek={trek} />
            ))}
          </div>
        ) : (
          <div className="w-full flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl text-center">
            <AlertCircle className="h-12 w-12 text-zinc-400 dark:text-zinc-600 mb-4 animate-bounce" />
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">No expeditions match your criteria</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm">
              We couldn't find any treks matching your filters. Try clearing your parameters or searching for a different destination.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
