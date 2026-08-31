import React from "react";
import { Users } from "lucide-react";
import { formatViewerCount, cn } from "@/lib/utils";

interface ViewerCounterProps {
  count: number;
  className?: string;
}

export function ViewerCounter({ count, className }: ViewerCounterProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-surface-elevated/80 border border-surface-border px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur-md select-none",
        className
      )}
    >
      <Users className="w-3.5 h-3.5 text-primary-400" />
      <span>
        <strong className="text-white font-semibold">{formatViewerCount(count)}</strong>{" "}
        {count === 1 ? "espectador" : "espectadores"}
      </span>
    </div>
  );
}
