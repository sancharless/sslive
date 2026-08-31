import React from "react";
import { Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConnectionQualityProps {
  quality: "excellent" | "good" | "poor" | "disconnected";
  className?: string;
}

export function ConnectionQuality({ quality, className }: ConnectionQualityProps) {
  const getInfo = () => {
    switch (quality) {
      case "excellent":
        return { label: "Excelente", color: "text-green-400", bg: "bg-green-500/10 border-green-500/30" };
      case "good":
        return { label: "Boa", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30" };
      case "poor":
        return { label: "Oscilando", color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" };
      default:
        return { label: "Desconectado", color: "text-slate-400", bg: "bg-slate-800 border-slate-700" };
    }
  };

  const info = getInfo();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium backdrop-blur-md select-none",
        info.bg,
        className
      )}
      title={`Qualidade da transmissão: ${info.label}`}
    >
      <Wifi className={cn("w-3.5 h-3.5", info.color)} />
      <span className={cn("text-[11px] font-semibold", info.color)}>{info.label}</span>
    </div>
  );
}
