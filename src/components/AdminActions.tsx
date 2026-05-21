"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateBookingStatusAction } from "@/actions/bookings";
import { Check, X, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminActionsProps {
  bookingId: string;
  currentStatus: "Pending" | "Confirmed" | "Cancelled";
}

export default function AdminActions({ bookingId, currentStatus }: AdminActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleStatusUpdate = async (status: "Confirmed" | "Cancelled") => {
    startTransition(async () => {
      try {
        const result = await updateBookingStatusAction(bookingId, status);
        if (!result.success) {
          alert(result.message); // Simple robust error notification
        } else {
          router.refresh(); // Trigger server data refresh instantly
        }
      } catch (err) {
        console.error("Failed to execute status update:", err);
        alert("An error occurred. Please try again.");
      }
    });
  };

  if (isPending) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
        <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-500" />
        <span>Updating...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      {/* Confirm Button */}
      {currentStatus !== "Confirmed" && (
        <button
          type="button"
          onClick={() => handleStatusUpdate("Confirmed")}
          title="Confirm Booking"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-250/20 transition-all cursor-pointer"
        >
          <Check className="h-4.5 w-4.5" />
        </button>
      )}

      {/* Cancel Button */}
      {currentStatus !== "Cancelled" && (
        <button
          type="button"
          onClick={() => handleStatusUpdate("Cancelled")}
          title="Cancel Booking"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 border border-rose-250/20 transition-all cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      )}
    </div>
  );
}
