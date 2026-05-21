"use client";

import { useState, useTransition, useMemo } from "react";
import { Trek, Booking } from "@/lib/db-mock";
import { 
  updateBookingStatusAction, 
  addDepartureDateAction, 
  resetDatabaseAction,
  simulateBookingAction
} from "@/actions/bookings";
import AdminActions from "@/components/AdminActions";
import { cn } from "@/lib/utils";
import {
  DollarSign,
  Users,
  Compass,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  FileText,
  Clock,
  ShieldCheck,
  Search,
  Calendar,
  RotateCcw,
  Plus,
  BarChart3,
  ListFilter,
  CheckCircle2,
  Trash2,
  Download,
  Flame,
  Activity,
  Award,
  ArrowUpRight
} from "lucide-react";

const statusStyles = {
  Pending: "bg-amber-500/10 text-amber-600 dark:text-amber-450 border-amber-500/20",
  Confirmed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border-emerald-500/20",
  Cancelled: "bg-rose-500/10 text-rose-600 dark:text-rose-450 border-rose-500/20"
};

const statusIcons = {
  Pending: Clock,
  Confirmed: CheckCircle,
  Cancelled: XCircle
};

interface AdminDashboardProps {
  allTreks: Trek[];
  allBookings: Booking[];
}

export default function AdminDashboard({ allTreks, allBookings }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "bookings" | "inventory" | "curation">("analytics");
  const [searchVal, setSearchVal] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Confirmed" | "Pending" | "Cancelled">("All");
  
  // Dynamic alerts/success frames
  const [dateMessage, setDateMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [systemMessage, setSystemMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form states
  const [selectedTrekId, setSelectedTrekId] = useState(allTreks[0]?.id || "");
  const [newDepartureDate, setNewDepartureDate] = useState("");
  const [newCapacity, setNewCapacity] = useState(12);

  const [isPending, startTransition] = useTransition();

  // 1. ADVANCED KPI CALCULATIONS (useMemo for performance)
  const stats = useMemo(() => {
    const active = allBookings.filter((b) => b.status !== "Cancelled");
    const totalRev = active.reduce((sum, b) => sum + b.totalCost, 0);
    const slots = active.reduce((sum, b) => sum + b.slotsBooked, 0);
    
    // Average Order Value (AOV)
    const aov = active.length > 0 ? Math.round(totalRev / active.length) : 0;
    
    // Capacity slots
    let maxCap = 0;
    let slotsLeft = 0;
    allTreks.forEach((t) => {
      t.dates.forEach((d) => {
        maxCap += t.maxGroupSize;
        slotsLeft += d.slotsRemaining;
      });
    });
    const slotsBooked = maxCap - slotsLeft;
    const utilization = maxCap > 0 ? Math.round((slotsBooked / maxCap) * 100) : 0;
    
    // Revenue Recovery Rate (recovered slots value vs cancelled)
    const cancelled = allBookings.filter((b) => b.status === "Cancelled");
    const cancelledRev = cancelled.reduce((sum, b) => sum + b.totalCost, 0);
    const recoveryRate = cancelledRev > 0 ? Math.round((totalRev / (totalRev + cancelledRev)) * 100) : 100;

    // Find nearest departure countdown
    const now = new Date();
    let nearestDays = Infinity;
    let nearestTrek = "";
    
    allTreks.forEach((t) => {
      t.dates.forEach((d) => {
        const diff = new Date(d.date).getTime() - now.getTime();
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        if (days > 0 && days < nearestDays) {
          nearestDays = days;
          nearestTrek = `${t.name} (${new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })})`;
        }
      });
    });

    return {
      totalRev,
      slots,
      aov,
      utilization,
      recoveryRate,
      nearestDays: nearestDays === Infinity ? null : nearestDays,
      nearestTrek
    };
  }, [allTreks, allBookings]);

  // 2. CHRONOLOGICAL REVENUE TRENDS FOR SVG LINE PLOT
  const lineChartPoints = useMemo(() => {
    const active = allBookings
      .filter((b) => b.status !== "Cancelled")
      .sort((a, b) => new Date(a.createdAt || "").getTime() - new Date(b.createdAt || "").getTime());

    if (active.length === 0) return [];

    let runningTotal = 0;
    return active.map((b, idx) => {
      runningTotal += b.totalCost;
      return {
        x: idx,
        y: runningTotal,
        label: b.id,
        date: new Date(b.createdAt || "").toLocaleDateString("en-US", { month: "short", day: "numeric" })
      };
    });
  }, [allBookings]);

  // 3. DIFFICULTY COUNTS FOR CONCENTRIC RINGS
  const difficultyDistribution = useMemo(() => {
    let easy = 0, moderate = 0, strenuous = 0;
    allBookings.forEach((b) => {
      if (b.status === "Cancelled") return;
      const trek = allTreks.find((t) => t.id === b.trekId);
      if (!trek) return;
      
      const diff = trek.difficulty.toLowerCase();
      if (diff === "easy") easy += b.slotsBooked;
      else if (diff === "moderate") moderate += b.slotsBooked;
      else if (diff === "strenuous") strenuous += b.slotsBooked;
    });

    const total = easy + moderate + strenuous || 1;
    return {
      easy: { count: easy, percent: Math.round((easy / total) * 100) },
      moderate: { count: moderate, percent: Math.round((moderate / total) * 100) },
      strenuous: { count: strenuous, percent: Math.round((strenuous / total) * 100) }
    };
  }, [allTreks, allBookings]);

  // 3.5. TREK SALES PERFORMANCE FOR HORIZONTAL DEMAND BARS
  const { trekSalesList, maxTrekValue } = useMemo(() => {
    const salesMap: Record<string, number> = {};
    
    // Initialize all treks with 0 sales
    allTreks.forEach((t) => {
      salesMap[t.name] = 0;
    });

    // Accumulate totalCost of active bookings
    allBookings.forEach((b) => {
      if (b.status !== "Cancelled") {
        salesMap[b.trekName] = (salesMap[b.trekName] || 0) + b.totalCost;
      }
    });

    // Map to list
    const list = Object.entries(salesMap).map(([name, value]) => ({
      name,
      value
    })).sort((a, b) => b.value - a.value);

    // Find max value for percentages
    const maxVal = Math.max(...list.map((item) => item.value), 1);

    return {
      trekSalesList: list,
      maxTrekValue: maxVal
    };
  }, [allTreks, allBookings]);

  // 4. ACTION TIMELINE GENERATION (DYNAMIC AUDIT LOG)
  const auditLogs = useMemo(() => {
    const logs: { id: string; type: "create" | "status" | "date"; message: string; time: string }[] = [];
    
    // Standard static logs
    logs.push({
      id: "log-seed-1",
      type: "status",
      message: "Agency session authenticated. Permit databases connected.",
      time: "Session Boot"
    });

    // Dynamic logs from current bookings
    allBookings.forEach((b) => {
      const timeStr = new Date(b.createdAt || "").toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit"
      });
      
      logs.push({
        id: `log-c-${b.id}`,
        type: "create",
        message: `Traveler ${b.customerName} submitted permit request ${b.id} for ${b.trekName} (${b.slotsBooked} seats).`,
        time: timeStr
      });

      if (b.status === "Confirmed") {
        logs.push({
          id: `log-s-${b.id}`,
          type: "status",
          message: `Booking ${b.id} confirmed by agency specialist. Permits allocated.`,
          time: "Processed"
        });
      } else if (b.status === "Cancelled") {
        logs.push({
          id: `log-x-${b.id}`,
          type: "status",
          message: `Booking ${b.id} cancelled. Restored ${b.slotsBooked} slots to departure table.`,
          time: "Processed"
        });
      }
    });

    return logs.reverse().slice(0, 8); // Top 8 recent events
  }, [allBookings]);

  // Filtered Bookings list for pagination/curation
  const filteredBookings = allBookings.filter((b) => {
    const matchSearch = 
      b.id.toLowerCase().includes(searchVal.toLowerCase()) ||
      b.trekName.toLowerCase().includes(searchVal.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchVal.toLowerCase()) ||
      b.customerPassport.toLowerCase().includes(searchVal.toLowerCase());
      
    const matchStatus = statusFilter === "All" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Handler: Add Departure Date
  const handleAddDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDepartureDate) {
      setDateMessage({ type: "error", text: "Select a calendar date." });
      return;
    }

    startTransition(async () => {
      const result = await addDepartureDateAction(selectedTrekId, newDepartureDate, newCapacity);
      if (result.success) {
        setDateMessage({ type: "success", text: result.message });
        setNewDepartureDate("");
      } else {
        setDateMessage({ type: "error", text: result.message });
      }
    });
  };

  // Handler: Simulate Quick Guest Checkout
  const handleSimulateBooking = () => {
    setSystemMessage(null);
    startTransition(async () => {
      const result = await simulateBookingAction();
      if (result.success) {
        setSystemMessage({ type: "success", text: result.message });
        setTimeout(() => setSystemMessage(null), 8000);
      } else {
        setSystemMessage({ type: "error", text: result.message });
      }
    });
  };

  // Handler: Wipes changes
  const handleResetDb = () => {
    if (!confirm("This will restore initial tour seeds. Dynamic entries will be cleared.")) return;
    
    startTransition(async () => {
      const result = await resetDatabaseAction();
      if (result.success) {
        setSystemMessage({ type: "success", text: result.message });
        setTimeout(() => setSystemMessage(null), 5000);
      } else {
        alert("Failed to reset database seed.");
      }
    });
  };

  // Export spreadsheet as .csv
  const handleExportCSV = () => {
    const headers = ["Reference ID", "Trek Name", "Departure Date", "Spots", "Total Cost", "Customer Name", "Passport", "Status", "Created At"];
    const rows = allBookings.map((b) => [
      b.id,
      `"${b.trekName.replace(/"/g, '""')}"`,
      b.departureDate,
      b.slotsBooked,
      b.totalCost,
      `"${b.customerName.replace(/"/g, '""')}"`,
      b.customerPassport,
      b.status,
      b.createdAt
    ]);
    
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `ApexTrek_Bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
      
      {/* 1. Header Toolbar with actions */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3 gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1.5 md:pb-0 scrollbar-none">
          {[
            { id: "analytics", label: "Executive Dashboard", icon: BarChart3 },
            { id: "bookings", label: "Bookings Log", icon: FileText },
            { id: "inventory", label: "Expedition Manager", icon: Compass },
            { id: "curation", label: "Backoffice Controls", icon: RotateCcw }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setDateMessage(null);
                }}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 border cursor-pointer shrink-0",
                  active
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                    : "bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Global Toolbar buttons */}
        <div className="flex items-center gap-2.5 shrink-0 self-center">
          {isPending && (
            <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-500 uppercase tracking-widest animate-pulse mr-2">
              <Clock className="h-4 w-4 animate-spin" /> syncing...
            </span>
          )}

          {/* Simulate Guest button */}
          <button
            onClick={handleSimulateBooking}
            disabled={isPending}
            className="h-9 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            title="Auto-checkout a random adventurer to test capacities"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Simulate Traveler</span>
          </button>

          {/* Export CSV button */}
          <button
            onClick={handleExportCSV}
            className="h-9 px-3 rounded-lg text-xs font-bold border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all cursor-pointer flex items-center gap-1.5"
            title="Download CSV spreadsheet list of bookings"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Global Feedback alerts */}
      {systemMessage && (
        <div className={cn(
          "p-4 rounded-xl text-xs font-bold flex items-start gap-2.5 border animate-fade-in shadow-sm max-w-4xl",
          systemMessage.type === "success"
            ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400"
            : "bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-450"
        )}>
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
          <span>{systemMessage.text}</span>
        </div>
      )}

      {/* 3. Stat Metrics KPI Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* KPI 1: Revenue & AOV */}
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 shadow-sm premium-card flex justify-between items-center relative overflow-hidden group">
          <div className="space-y-1 z-10">
            <span className="block text-[9px] font-black uppercase tracking-widest text-zinc-400">
              Aggregate Revenue
            </span>
            <span className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight block">
              ${stats.totalRev.toLocaleString()}
            </span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium block">
              AOV: <strong className="text-indigo-600 dark:text-indigo-400">${stats.aov}</strong> / group
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 2: Seat efficiency */}
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 shadow-sm premium-card flex justify-between items-center relative overflow-hidden group">
          <div className="space-y-1 z-10">
            <span className="block text-[9px] font-black uppercase tracking-widest text-zinc-400">
              Active Travelers
            </span>
            <span className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight block">
              {stats.slots} Booked
            </span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium block">
              Capacity: <strong className="text-emerald-500">{stats.utilization}%</strong> filled
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 3: Cancel Recovery Rate */}
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 shadow-sm premium-card flex justify-between items-center relative overflow-hidden group">
          <div className="space-y-1 z-10">
            <span className="block text-[9px] font-black uppercase tracking-widest text-zinc-400">
              Recovery Health
            </span>
            <span className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight block">
              {stats.recoveryRate}% Active
            </span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium block">
              Slot losses minimized successfully
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
            <Activity className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 4: Countdown to next launch */}
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 shadow-sm premium-card flex justify-between items-center relative overflow-hidden group">
          <div className="space-y-1 z-10 max-w-[70%]">
            <span className="block text-[9px] font-black uppercase tracking-widest text-zinc-400">
              Next Departure
            </span>
            {stats.nearestDays !== null ? (
              <>
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight block animate-pulse">
                  In {stats.nearestDays} Days
                </span>
                <span className="text-[10px] text-zinc-550 dark:text-zinc-400 font-bold truncate block" title={stats.nearestTrek}>
                  {stats.nearestTrek}
                </span>
              </>
            ) : (
              <span className="text-sm font-bold text-zinc-500 block pt-1">
                No active departures set
              </span>
            )}
          </div>
          <div className="h-12 w-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
            <Flame className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 4. Tab view components */}
      <div className="transition-all duration-300">
        
        {/* EXECUTIVE DASHBOARD (ANALYTICS) */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-fade-in">
            {/* Split layout: SVG trends line + Concentric circular donuts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Box A: SVG Chronological Billing Trends Line Chart (Span 2) */}
              <div className="lg:col-span-2 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="mb-4">
                  <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    Administrative Billings Accumulation
                  </h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                    Chronological growth line of secure transactional values
                  </p>
                </div>

                {/* SVG Line Graph */}
                {lineChartPoints.length > 0 ? (
                  <div className="w-full aspect-[2.3/1] relative py-2">
                    <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45"/>
                          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0"/>
                        </linearGradient>
                      </defs>
                      
                      {/* Gridlines */}
                      <line x1="0" y1="20" x2="500" y2="20" stroke="rgba(128,128,128,0.1)" strokeDasharray="4 4" />
                      <line x1="0" y1="80" x2="500" y2="80" stroke="rgba(128,128,128,0.1)" strokeDasharray="4 4" />
                      <line x1="0" y1="140" x2="500" y2="140" stroke="rgba(128,128,128,0.1)" strokeDasharray="4 4" />
                      <line x1="0" y1="190" x2="500" y2="190" stroke="rgba(128,128,128,0.25)" />

                      {/* Generate plot values */}
                      {(() => {
                        const totalPoints = lineChartPoints.length;
                        const maxVal = stats.totalRev || 1;
                        
                        const coordinates = lineChartPoints.map((pt, idx) => {
                          const x = totalPoints > 1 ? (idx / (totalPoints - 1)) * 480 + 10 : 250;
                          const y = 180 - (pt.y / maxVal) * 150;
                          return { x, y, label: pt.label, value: pt.y, date: pt.date };
                        });

                        const linePath = coordinates.reduce((path, pt, idx) => {
                          return path + `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y} `;
                        }, "");

                        const areaPath = lineCoordinatesToAreaPath(coordinates);

                        return (
                          <>
                            {/* Area Gradient */}
                            {coordinates.length > 1 && (
                              <path d={areaPath} fill="url(#chartGradient)" />
                            )}
                            
                            {/* SVG Glowing Line */}
                            <path
                              d={linePath}
                              fill="none"
                              stroke="#6366f1"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="drop-shadow-[0_2px_10px_rgba(99,102,241,0.45)]"
                            />

                            {/* Circle Markers */}
                            {coordinates.map((pt, idx) => (
                              <g key={pt.label} className="group/dot cursor-pointer">
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r="4.5"
                                  fill="#818cf8"
                                  stroke="#ffffff"
                                  strokeWidth="2"
                                  className="transition-all hover:r-7 duration-200"
                                />
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r="11"
                                  fill="#6366f1"
                                  fillOpacity="0"
                                  className="hover:fill-opacity-15 transition-all duration-200"
                                />
                                {/* Dynamic SVG Tooltip */}
                                <title>{`${pt.date}: $${pt.value.toLocaleString()} (${pt.label})`}</title>
                              </g>
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                ) : (
                  <div className="py-12 text-center text-zinc-400 text-xs">
                    Insufficient dataset to plot revenue timeline trends.
                  </div>
                )}
                
                <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400 uppercase tracking-widest pt-2 border-t border-zinc-100 dark:border-zinc-900">
                  <span>Start of Records</span>
                  <span>Live Cumulative Trend Summary</span>
                  <span>Current Cap</span>
                </div>
              </div>

              {/* Box B: Concentric Circle Activity Rings for difficulty distributions */}
              <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    Trail Load Distribution
                  </h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                    Concentric tracking of seat bookings by difficulty level
                  </p>
                </div>

                {/* SVG Concentric Rings */}
                <div className="flex justify-center items-center py-4 relative">
                  <svg width="150" height="150" viewBox="0 0 100 100" className="transform -rotate-90">
                    {/* Ring 1 background */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(244,63,94,0.08)" strokeWidth="6" />
                    {/* Ring 1 active: Strenuous */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#f43f5e"
                      strokeWidth="6.5"
                      strokeDasharray={calculateStrokeDash(difficultyDistribution.strenuous.percent, 40)}
                      strokeLinecap="round"
                    />

                    {/* Ring 2 background */}
                    <circle cx="50" cy="50" r="30" fill="transparent" stroke="rgba(245,158,11,0.08)" strokeWidth="6" />
                    {/* Ring 2 active: Moderate */}
                    <circle
                      cx="50"
                      cy="50"
                      r="30"
                      fill="transparent"
                      stroke="#f59e0b"
                      strokeWidth="6.5"
                      strokeDasharray={calculateStrokeDash(difficultyDistribution.moderate.percent, 30)}
                      strokeLinecap="round"
                    />

                    {/* Ring 3 background */}
                    <circle cx="50" cy="50" r="20" fill="transparent" stroke="rgba(99,102,241,0.08)" strokeWidth="6" />
                    {/* Ring 3 active: Easy */}
                    <circle
                      cx="50"
                      cy="50"
                      r="20"
                      fill="transparent"
                      stroke="#6366f1"
                      strokeWidth="6.5"
                      strokeDasharray={calculateStrokeDash(difficultyDistribution.easy.percent, 20)}
                      strokeLinecap="round"
                    />
                  </svg>
                  
                  {/* Legend Indicator summary absolute */}
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none">LOAD</span>
                    <span className="text-xs font-black text-zinc-900 dark:text-white mt-0.5">{stats.slots} seats</span>
                  </div>
                </div>

                {/* legend tags list */}
                <div className="grid grid-cols-3 gap-2 border-t border-zinc-100 dark:border-zinc-900 pt-3">
                  <div className="text-center">
                    <span className="block text-[8px] font-extrabold uppercase text-rose-500 leading-none">Strenuous</span>
                    <span className="text-xs font-black text-zinc-800 dark:text-zinc-200 mt-1 block">{difficultyDistribution.strenuous.percent}%</span>
                    <span className="text-[9px] text-zinc-400 font-semibold">{difficultyDistribution.strenuous.count} slots</span>
                  </div>
                  <div className="text-center">
                    <span className="block text-[8px] font-extrabold uppercase text-amber-500 leading-none">Moderate</span>
                    <span className="text-xs font-black text-zinc-800 dark:text-zinc-200 mt-1 block">{difficultyDistribution.moderate.percent}%</span>
                    <span className="text-[9px] text-zinc-400 font-semibold">{difficultyDistribution.moderate.count} slots</span>
                  </div>
                  <div className="text-center">
                    <span className="block text-[8px] font-extrabold uppercase text-indigo-500 leading-none">Easy</span>
                    <span className="text-xs font-black text-zinc-800 dark:text-zinc-200 mt-1 block">{difficultyDistribution.easy.percent}%</span>
                    <span className="text-[9px] text-zinc-400 font-semibold">{difficultyDistribution.easy.count} slots</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Split layout Row 2: Bar charts + Activity audit timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* SVGBars: Trek sales performance (Span 2) */}
              <div className="lg:col-span-2 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    Expedition Route Demand
                  </h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                    Live revenue generated per trail category
                  </p>
                </div>

                <div className="space-y-4">
                  {trekSalesList.map((trek) => {
                    const percent = Math.round((trek.value / maxTrekValue) * 100) || 0;
                    return (
                      <div key={trek.name} className="space-y-1">
                        <div className="flex justify-between items-baseline text-[11px] font-semibold">
                          <span className="text-zinc-700 dark:text-zinc-350">{trek.name}</span>
                          <span className="font-extrabold text-zinc-900 dark:text-white">${trek.value.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="h-3.5 w-full rounded-md bg-zinc-50 dark:bg-zinc-900 overflow-hidden border border-zinc-150 dark:border-zinc-800/40">
                            <div
                              style={{ width: `${percent}%` }}
                              className="h-full rounded-md bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-700"
                            />
                          </div>
                          <span className="text-[9px] font-bold text-zinc-400 shrink-0 w-8 text-right">
                            {percent}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic activity stream timeline (Span 1) */}
              <div className="lg:col-span-1 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    Real-Time Security Event Stream
                  </h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                    Live operational records tracker
                  </p>
                </div>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {auditLogs.map((log) => {
                    const iconColor = log.type === "create" ? "text-emerald-500 bg-emerald-500/10" : "text-indigo-500 bg-indigo-500/10";
                    return (
                      <div key={log.id} className="flex gap-3 text-xs leading-relaxed border-l-2 border-zinc-100 dark:border-zinc-900 pl-3 relative">
                        <div className={cn("h-5 w-5 rounded-full shrink-0 flex items-center justify-center absolute -left-2.5 top-0", iconColor)}>
                          <Award className="h-3 w-3" />
                        </div>
                        <div className="space-y-0.5 pl-2">
                          <p className="font-semibold text-zinc-700 dark:text-zinc-350">{log.message}</p>
                          <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">{log.time}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest border-t border-zinc-100 dark:border-zinc-900 pt-3 flex justify-between items-center mt-2 select-none">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                    SYSTEM STABLE
                  </span>
                  <span>AUDIT STAMP ENCRYPTED</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* BOOKINGS TABLE WITH SEARCH AND FILTERS */}
        {activeTab === "bookings" && (
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-900 pb-4">
              <div>
                <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="h-4.5 w-4.5 text-indigo-500" /> Bookings Curation Log
                </h3>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                  Confirm pending clients or restore slots in real-time
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search ID, Trek, Traveler..."
                    value={searchVal}
                    onChange={(e) => setSearchVal(e.target.value)}
                    className="w-full sm:w-64 h-9 pl-8 pr-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 font-medium"
                  />
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                </div>

                <div className="flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 bg-zinc-50 dark:bg-zinc-900">
                  {["All", "Confirmed", "Pending", "Cancelled"].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status as any)}
                      className={cn(
                        "px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer",
                        statusFilter === status
                          ? "bg-white dark:bg-zinc-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-zinc-200/40 dark:border-zinc-700/30"
                          : "text-zinc-550 dark:text-zinc-400 hover:text-zinc-855 dark:hover:text-white"
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredBookings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-150/40 dark:border-zinc-850/40">
                    <tr>
                      <th className="pb-3 pr-2">Reference ID</th>
                      <th className="pb-3 pr-2">Expedition</th>
                      <th className="pb-3 pr-2">Traveler Details</th>
                      <th className="pb-3 pr-2 text-center">Spots</th>
                      <th className="pb-3 pr-2">Total Paid</th>
                      <th className="pb-3 pr-2">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-150/30 dark:divide-zinc-850/30">
                    {filteredBookings.map((b) => {
                      const Icon = statusIcons[b.status];
                      
                      return (
                        <tr key={b.id} className="group hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                          <td className="py-3.5 pr-2 font-mono font-black text-indigo-650 dark:text-indigo-400 select-all">
                            {b.id}
                          </td>
                          <td className="py-3.5 pr-2">
                            <span className="block font-bold text-zinc-900 dark:text-white truncate max-w-[160px]" title={b.trekName}>
                              {b.trekName}
                            </span>
                            <span className="text-[9px] text-zinc-500 font-semibold block mt-0.5">
                              Departure: {new Date(b.departureDate).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric"
                              })}
                            </span>
                          </td>
                          <td className="py-3.5 pr-2 font-medium text-zinc-800 dark:text-zinc-350">
                            <span className="block font-semibold truncate max-w-[130px]" title={b.customerName}>
                              {b.customerName}
                            </span>
                            <span className="text-[9px] text-zinc-405 font-mono block mt-0.5" title="Passport ID">
                              Passport: {b.customerPassport}
                            </span>
                          </td>
                          <td className="py-3.5 pr-2 text-center font-bold text-zinc-900 dark:text-white">
                            {b.slotsBooked}
                          </td>
                          <td className="py-3.5 pr-2 font-extrabold text-zinc-950 dark:text-white">
                            ${b.totalCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 pr-2">
                            <span className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider shadow-sm",
                              statusStyles[b.status]
                            )}>
                              <Icon className="h-3 w-3" />
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <div className="flex justify-end">
                              <AdminActions bookingId={b.id} currentStatus={b.status} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center bg-zinc-50 dark:bg-zinc-900/10 border border-zinc-200/40 dark:border-zinc-800/40 rounded-2xl">
                <Search className="h-10 w-10 text-zinc-400 mx-auto mb-3 animate-pulse" />
                <span className="block text-sm font-bold text-zinc-900 dark:text-white">No bookings match search filters</span>
                <span className="text-xs text-zinc-500 mt-1 block">Try adjusting your keyword query or status settings.</span>
              </div>
            )}
          </div>
        )}

        {/* INVENTORY MANAGER */}
        {activeTab === "inventory" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            {/* Left Col (Span 2): Trail Capacity Table */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-6">
              <div>
                <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Compass className="h-4.5 w-4.5 text-indigo-500" /> Expedition Permit Monitor
                </h3>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                  Slot allocations per departure date
                </p>
              </div>

              <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                {allTreks.map((trek) => (
                  <div key={trek.id} className="space-y-3 border-b border-zinc-150/40 dark:border-zinc-850/40 pb-4 last:border-0 last:pb-0">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-sm font-black text-zinc-900 dark:text-zinc-100 block">
                          {trek.name}
                        </span>
                        <span className="text-[10px] font-bold text-indigo-655 dark:text-indigo-400 uppercase tracking-widest">
                          {trek.region} &bull; {trek.difficulty} &bull; ${trek.price} USD
                        </span>
                      </div>
                      <span className="text-xs font-semibold px-2 py-0.5 bg-zinc-50 dark:bg-zinc-900 text-zinc-400 border border-zinc-150 dark:border-zinc-800 rounded-md">
                        Max Capacity: {trek.maxGroupSize}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {trek.dates.map((d) => {
                        const slotsBooked = trek.maxGroupSize - d.slotsRemaining;
                        const fillPercent = Math.round((slotsBooked / trek.maxGroupSize) * 100);

                        return (
                          <div key={d.date} className="bg-zinc-50 dark:bg-zinc-900/30 p-3 rounded-xl border border-zinc-200/50 dark:border-zinc-800/40 text-[11px] space-y-2">
                            <div className="flex justify-between items-center text-zinc-500">
                              <span className="font-bold flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                                {new Date(d.date).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric"
                                })}
                              </span>
                              <span className={cn(
                                "font-extrabold",
                                d.slotsRemaining === 0 ? "text-rose-500 animate-pulse" : "text-zinc-700 dark:text-zinc-300"
                              )}>
                                {d.slotsRemaining === 0 ? "SOLD OUT" : `${d.slotsRemaining} spots remain`}
                              </span>
                            </div>

                            <div className="flex justify-between items-baseline text-[10px] text-zinc-400 font-semibold">
                              <span>Occupancy Rate</span>
                              <span>{fillPercent}%</span>
                            </div>

                            <div className="h-2 w-full rounded-full bg-zinc-200/50 dark:bg-zinc-850 overflow-hidden">
                              <div
                                style={{ width: `${fillPercent}%` }}
                                className={cn(
                                  "h-full rounded-full transition-all duration-500",
                                  fillPercent >= 80 
                                    ? "bg-rose-500" 
                                    : fillPercent >= 50 
                                    ? "bg-amber-500" 
                                    : "bg-indigo-500"
                                )}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Col (Span 1): Departure Inserter Form */}
            <div className="lg:col-span-1 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-5 h-fit">
              <div>
                <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Plus className="h-4.5 w-4.5 text-indigo-500" /> Add Departure Date
                </h3>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                  Expand tour capacities in real-time
                </p>
              </div>

              {dateMessage && (
                <div className={cn(
                  "p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2 border animate-fade-in",
                  dateMessage.type === "success"
                    ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                    : "bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-450"
                )}>
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{dateMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleAddDate} className="space-y-4 text-xs font-semibold">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="trekSelect" className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">
                    Select Expedition Catalog
                  </label>
                  <select
                    id="trekSelect"
                    value={selectedTrekId}
                    onChange={(e) => setSelectedTrekId(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all cursor-pointer font-medium"
                  >
                    {allTreks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="depDate" className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">
                    Departure Calendar Date
                  </label>
                  <input
                    id="depDate"
                    type="date"
                    required
                    value={newDepartureDate}
                    onChange={(e) => {
                      setNewDepartureDate(e.target.value);
                      setDateMessage(null);
                    }}
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all cursor-pointer font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="depCapacity" className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">
                    Target Group Slots Capacity
                  </label>
                  <input
                    id="depCapacity"
                    type="number"
                    min={2}
                    max={25}
                    required
                    value={newCapacity}
                    onChange={(e) => {
                      setNewCapacity(parseInt(e.target.value, 10) || 12);
                      setDateMessage(null);
                    }}
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all cursor-pointer font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full h-11 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wider uppercase transition-all duration-200 shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="h-4.5 w-4.5" />
                  <span>{isPending ? "Configuring Date..." : "Insert Departure Date"}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SYSTEM CURATION BACKOFFICE */}
        {activeTab === "curation" && (
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-6 max-w-2xl mx-auto animate-fade-in">
            <div className="text-center space-y-3">
              <RotateCcw className="h-12 w-12 text-rose-500 mx-auto animate-pulse" />
              <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                System Reset Operations
              </h3>
              <p className="text-xs text-zinc-450 dark:text-zinc-450 max-w-md mx-auto leading-relaxed">
                Restore the core database file seed settings. This clears all simulated checkout records, resets slots remaining indices, and overrides test profiles instantly back to factory demo defaults.
              </p>
            </div>

            <div className="pt-4 flex flex-col gap-3 items-center justify-center">
              <button
                onClick={handleResetDb}
                disabled={isPending}
                className="w-full sm:w-auto h-12 px-8 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold tracking-wider uppercase shadow-md shadow-rose-600/10 transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Trash2 className="h-4.5 w-4.5 animate-pulse" />
                <span>{isPending ? "Re-seeding database logs..." : "Factory Reset Database Seed"}</span>
              </button>
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider text-center block">
                Warning: This overrides src/data/db.json instantly and wipes changes.
              </span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}

// Helper: Generates SVG Area polygon path for visual line chart drop-fill
function lineCoordinatesToAreaPath(coordinates: { x: number; y: number }[]): string {
  if (coordinates.length === 0) return "";
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  
  let path = `M ${first.x} 190 `;
  coordinates.forEach((pt) => {
    path += `L ${pt.x} ${pt.y} `;
  });
  path += `L ${last.x} 190 Z`;
  return path;
}

// Helper: Calculates SVG concentric progress bar stroke lengths
function calculateStrokeDash(percent: number, radius: number): string {
  const circumference = 2 * Math.PI * radius;
  const strokeLength = (percent / 100) * circumference;
  const spaceLength = circumference - strokeLength;
  return `${strokeLength} ${spaceLength}`;
}
