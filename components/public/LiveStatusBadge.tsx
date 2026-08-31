import React from "react";
import { BroadcastStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Radio } from "lucide-react";

interface LiveStatusBadgeProps {
  status: BroadcastStatus;
  className?: string;
}

export function LiveStatusBadge({ status, className }: LiveStatusBadgeProps) {
  if (status === "live") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400 shadow-lg shadow-emerald-500/20 select-none",
          className
        )}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
        </span>
        <span>AO VIVO</span>
      </div>
    );
  }

  if (status === "preparing") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs font-medium uppercase tracking-wider text-amber-400 select-none",
          className
        )}
      >
        <Radio className="w-3.5 h-3.5 animate-spin" />
        <span>PREPARANDO</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 px-3 py-1 text-xs font-medium uppercase tracking-wider text-slate-400 select-none",
        className
      )}
    >
      <span className="h-2 w-2 rounded-full bg-slate-500"></span>
      <span>OFFLINE</span>
    </div>
  );
}
