"use client";

import { useState, useMemo } from "react";
import { ItineraryDay } from "@/lib/db-mock";
import { Mountain, Clock, Landmark, Navigation, ArrowUpRight, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ElevationProfileProps {
  itinerary: ItineraryDay[];
}

interface ParsedPoint {
  day: number;
  title: string;
  description: string;
  elevationStr: string;
  elevationNum: number;
  hours: number;
}

interface ChartCoordinate extends ParsedPoint {
  x: number;
  y: number;
}

export default function ElevationProfile({ itinerary }: ElevationProfileProps) {
  const [activeDayIdx, setActiveDayIdx] = useState<number>(0);

  // Parse elevation text into numerical values
  const parsedData = useMemo(() => {
    if (!itinerary || itinerary.length === 0) {
      return {
        points: [] as ParsedPoint[],
        maxElev: 0,
        minElev: 0
      };
    }

    const parsed: ParsedPoint[] = itinerary.map((day) => {
      const elevStr = day.elevation;
      // Extract number before 'm' (e.g., "5,364m")
      const match = elevStr.replace(/,/g, "").match(/(\d+)\s*m/i);
      const elevNum = match ? parseInt(match[1], 10) : parseInt(elevStr.replace(/[^\d]/g, ""), 10) || 0;
      
      return {
        day: day.day,
        title: day.title,
        description: day.description,
        elevationStr: elevStr,
        elevationNum: elevNum,
        hours: day.hours
      };
    });

    const elevations = parsed.map(d => d.elevationNum);
    const maxElev = Math.max(...elevations, 100);
    const minElev = Math.min(...elevations, 0);

    return {
      points: parsed,
      maxElev,
      minElev
    };
  }, [itinerary]);

  const activeDay = parsedData.points?.[activeDayIdx];

  // SVG Coordinates calculations
  const chartCoordinates = useMemo<ChartCoordinate[]>(() => {
    if (!parsedData.points || parsedData.points.length === 0) return [];
    
    const { points, maxElev, minElev } = parsedData;
    const count = points.length;
    const range = maxElev - minElev || 1;

    return points.map((pt: ParsedPoint, idx: number): ChartCoordinate => {
      // Scale x from 30 to 470
      const x = count > 1 ? (idx / (count - 1)) * 430 + 35 : 250;
      // Scale y from 140 (min elevation) to 30 (max elevation)
      const y = 145 - ((pt.elevationNum - minElev) / range) * 110;
      return {
        ...pt,
        x,
        y
      };
    });
  }, [parsedData]);

  // Generate SVG Path
  const linePath = useMemo(() => {
    if (chartCoordinates.length === 0) return "";
    return chartCoordinates.reduce((path: string, pt: ChartCoordinate, idx: number) => {
      return path + `${idx === 0 ? "M" : "L"} ${pt.x} ${pt.y} `;
    }, "");
  }, [chartCoordinates]);

  // Generate SVG Area Path
  const areaPath = useMemo(() => {
    if (chartCoordinates.length === 0) return "";
    const first = chartCoordinates[0];
    const last = chartCoordinates[chartCoordinates.length - 1];
    let path = `M ${first.x} 155 `;
    chartCoordinates.forEach((pt: ChartCoordinate) => {
      path += `L ${pt.x} ${pt.y} `;
    });
    path += `L ${last.x} 155 Z`;
    return path;
  }, [chartCoordinates]);

  if (!itinerary || itinerary.length === 0) return null;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-150/40 dark:border-zinc-850/40 pb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-indigo-500" />
          <div>
            <h2 className="text-xl font-bold text-zinc-950 dark:text-white">Interactive Elevation Profile</h2>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest mt-0.5">
              Waypoint elevation profiles & timeline statistics
            </p>
          </div>
        </div>
        
        {/* Summit Stat Block */}
        <div className="flex items-center gap-2 self-start sm:self-center bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 px-3.5 py-1.5 rounded-xl">
          <Mountain className="h-4.5 w-4.5 text-indigo-500" />
          <div>
            <span className="block text-[8px] font-black uppercase text-indigo-400 tracking-wider">Summit Peak</span>
            <span className="text-xs font-black text-zinc-900 dark:text-white leading-none">
              {parsedData.maxElev.toLocaleString()}m
            </span>
          </div>
        </div>
      </div>

      {/* Split visual Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* SVG Graphic (Span 3) */}
        <div className="lg:col-span-3 bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 shadow-sm relative flex flex-col justify-between overflow-hidden">
          
          <div className="w-full aspect-[2.4/1] relative py-2 select-none">
            <svg viewBox="0 0 500 170" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="elevGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* horizontal altitude grid lines */}
              <line x1="20" y1="35" x2="480" y2="35" stroke="rgba(128,128,128,0.07)" strokeDasharray="3 3" />
              <line x1="20" y1="90" x2="480" y2="90" stroke="rgba(128,128,128,0.07)" strokeDasharray="3 3" />
              <line x1="20" y1="145" x2="480" y2="145" stroke="rgba(128,128,128,0.15)" />

              {/* Area Gradient under curve */}
              {areaPath && (
                <path d={areaPath} fill="url(#elevGradient)" />
              )}

              {/* Elevation Line path */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="drop-shadow-[0_2px_8px_rgba(99,102,241,0.2)]"
                />
              )}

              {/* Coordinate Nodes */}
              {chartCoordinates.map((pt: ChartCoordinate, idx: number) => {
                const isActive = idx === activeDayIdx;
                return (
                  <g
                    key={pt.day}
                    onClick={() => setActiveDayIdx(idx)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? "6" : "4.5"}
                      fill={isActive ? "#6366f1" : "#818cf8"}
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="transition-all duration-200"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="12"
                      fill="#6366f1"
                      fillOpacity="0"
                      className="hover:fill-opacity-10 transition-all duration-200"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* SVG X-Axis Labels */}
          <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest pt-3 border-t border-zinc-100 dark:border-zinc-900">
            <span>Day 1 ({chartCoordinates[0]?.elevationStr})</span>
            <span>Trail Profile Timeline</span>
            <span>Day {chartCoordinates.length} ({chartCoordinates[chartCoordinates.length - 1]?.elevationStr})</span>
          </div>

        </div>

        {/* Detailed Stats Panel (Span 2) */}
        <div className="lg:col-span-2 bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-800/40 rounded-2xl p-5 flex flex-col justify-between gap-4">
          {activeDay ? (
            <div className="space-y-4 animate-fade-in flex-1 flex flex-col justify-between">
              
              <div className="space-y-3">
                {/* Header title */}
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold text-xs shadow-sm">
                    {activeDay.day}
                  </span>
                  <div className="truncate max-w-[80%]">
                    <h4 className="text-xs font-black text-zinc-450 uppercase tracking-wider leading-none">
                      Active Trail Waypoint
                    </h4>
                    <span className="text-sm font-bold text-zinc-900 dark:text-white truncate block mt-0.5" title={activeDay.title}>
                      {activeDay.title}
                    </span>
                  </div>
                </div>

                {/* Description summary */}
                <p className="text-xs leading-relaxed text-zinc-550 dark:text-zinc-400 font-medium">
                  {activeDay.description}
                </p>
              </div>

              {/* Waypoint details box */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/40">
                <div className="bg-white dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-150/40 dark:border-zinc-850/40 flex items-center gap-2">
                  <ArrowUpRight className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                  <div>
                    <span className="block text-[8px] font-bold text-zinc-400 uppercase leading-none">Altitude</span>
                    <strong className="text-xs text-zinc-800 dark:text-white block mt-0.5">{activeDay.elevationStr}</strong>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-150/40 dark:border-zinc-850/40 flex items-center gap-2">
                  <Clock className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                  <div>
                    <span className="block text-[8px] font-bold text-zinc-400 uppercase leading-none">Hiking Time</span>
                    <strong className="text-xs text-zinc-800 dark:text-white block mt-0.5">{activeDay.hours} Hours</strong>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="py-8 text-center text-zinc-400 text-xs my-auto">
              Select a waypoint node on the elevation profile chart to view live trail guide metrics.
            </div>
          )}

          {/* Quick instructions badge */}
          <div className="text-[9px] font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest text-center flex items-center justify-center gap-1.5 select-none bg-indigo-500/5 py-1.5 rounded-lg border border-indigo-500/10">
            <Navigation className="h-3 w-3 animate-pulse" />
            <span>Interactive Waypoint Guide &bull; Click Node</span>
          </div>

        </div>

      </div>
    </div>
  );
}
