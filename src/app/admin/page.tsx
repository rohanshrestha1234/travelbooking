import { getTreks, getBookings } from "@/lib/db-mock";
import AdminDashboard from "@/components/AdminDashboard";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  // Fetch active collections on the server
  const allTreks = await getTreks();
  const allBookings = await getBookings();

  return (
    <div className="flex-1 pb-16 bg-zinc-50 dark:bg-black">
      {/* Premium Dashboard Top Header Banner */}
      <section className="bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-zinc-950 dark:text-white">
              Expedition Agency Center
            </h1>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest mt-1">
              ApexTrek Administrative Operations
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 select-none shrink-0 w-fit">
            <ShieldCheck className="h-4 w-4" /> Agent Session Active
          </div>
        </div>
      </section>

      {/* Interactive Administrative dashboard client layer */}
      <AdminDashboard allTreks={allTreks} allBookings={allBookings} />
    </div>
  );
}
