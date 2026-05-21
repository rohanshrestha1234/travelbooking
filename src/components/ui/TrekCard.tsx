import Link from "next/link";
import Image from "next/image";
import { Calendar, MapPin, ArrowRight, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Trek } from "@/lib/db-mock";

interface TrekCardProps {
  trek: Trek;
}

export default function TrekCard({ trek }: TrekCardProps) {
  // Determine difficulty styling
  const difficultyStyles = {
    Easy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    Moderate: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    Strenuous: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  };

  // Sum total remaining slots across all available dates
  const totalSlotsRemaining = trek.dates.reduce((acc, d) => acc + d.slotsRemaining, 0);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200/60 dark:border-zinc-800/60 bg-white dark:bg-zinc-950 premium-card">
      {/* Trek Visual Preview */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        <Image
          src={trek.image}
          alt={trek.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          priority={false}
        />
        {/* Absolute Badges overlay */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <span
            className={cn(
              "px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md shadow-sm",
              difficultyStyles[trek.difficulty]
            )}
          >
            {trek.difficulty}
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-900/80 text-white backdrop-blur-md">
            <Flame className="h-3 w-3 text-amber-400 fill-amber-400" /> {trek.duration} Days
          </span>
        </div>
      </div>

      {/* Trek Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mb-2">
          <MapPin className="h-3.5 w-3.5 text-indigo-500" />
          <span>{trek.region}</span>
        </div>

        <h3 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {trek.name}
        </h3>

        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
          {trek.description}
        </p>

        {/* Highlight bullets */}
        <ul className="mb-5 space-y-1 text-xs text-zinc-400 dark:text-zinc-500 hidden md:block">
          {trek.highlights.slice(0, 2).map((hl, idx) => (
            <li key={idx} className="truncate">
              &bull; {hl}
            </li>
          ))}
        </ul>

        {/* Pricing & Booking CTA Footer */}
        <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between gap-4">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Price per person
            </span>
            <span className="text-xl font-extrabold text-zinc-950 dark:text-white">
              ${trek.price}
            </span>
          </div>

          <Link
            href={`/treks/${trek.slug}`}
            className="flex items-center gap-1.5 px-4 h-10 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-indigo-600 text-white dark:bg-zinc-800 dark:hover:bg-indigo-600 transition-all duration-300"
          >
            <span>View Route</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
