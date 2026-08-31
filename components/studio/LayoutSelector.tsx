"use client";

import React from "react";
import { BroadcastLayout } from "@/lib/types";
import { Monitor, Camera, Columns, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutSelectorProps {
  currentLayout: BroadcastLayout;
  onSelectLayout: (layout: BroadcastLayout) => void;
  disabled?: boolean;
}

export function LayoutSelector({
  currentLayout,
  onSelectLayout,
  disabled = false,
}: LayoutSelectorProps) {
  const layouts: {
    id: BroadcastLayout;
    label: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "screen-focus",
      label: "Tela + PiP Câmera",
      description: "Tela grande com webcam flutuante no canto inferior",
      icon: (
        <div className="relative w-8 h-5 rounded border border-current bg-surface-elevated flex items-center justify-center">
          <Monitor className="w-3.5 h-3.5 text-primary-400" />
          <div className="absolute bottom-0.5 right-0.5 w-2.5 h-2 rounded-sm bg-accent-violet border border-white/20" />
        </div>
      ),
    },
    {
      id: "camera-focus",
      label: "Câmera + PiP Tela",
      description: "Webcam grande com tela flutuante no canto",
      icon: (
        <div className="relative w-8 h-5 rounded border border-current bg-surface-elevated flex items-center justify-center">
          <Camera className="w-3.5 h-3.5 text-accent-violet" />
          <div className="absolute bottom-0.5 right-0.5 w-2.5 h-2 rounded-sm bg-primary-500 border border-white/20" />
        </div>
      ),
    },
    {
      id: "screen-only",
      label: "Apenas Tela",
      description: "Compartilhamento de tela em tela cheia",
      icon: (
        <div className="w-8 h-5 rounded border border-current bg-surface-elevated flex items-center justify-center">
          <Monitor className="w-3.5 h-3.5 text-primary-400" />
        </div>
      ),
    },
    {
      id: "camera-only",
      label: "Apenas Câmera",
      description: "Transmissão exclusiva da webcam",
      icon: (
        <div className="w-8 h-5 rounded border border-current bg-surface-elevated flex items-center justify-center">
          <Camera className="w-3.5 h-3.5 text-accent-violet" />
        </div>
      ),
    },
    {
      id: "side-by-side",
      label: "Lado a Lado",
      description: "Tela e câmera dividindo a transmissão (50/50)",
      icon: (
        <div className="w-8 h-5 rounded border border-current bg-surface-elevated grid grid-cols-2 gap-0.5 p-0.5">
          <div className="bg-primary-500/40 rounded-[2px]" />
          <div className="bg-accent-violet/40 rounded-[2px]" />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <LayoutTemplate className="w-3.5 h-3.5 text-primary-400" />
        <span>Layout da Transmissão</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {layouts.map((item) => {
          const isSelected = currentLayout === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectLayout(item.id)}
              className={cn(
                "flex flex-col items-start p-3 rounded-2xl border text-left transition-all duration-200",
                isSelected
                  ? "bg-primary-600/15 border-primary-500 shadow-md shadow-primary-950 text-white"
                  : "bg-surface-elevated/70 border-surface-border text-slate-400 hover:text-slate-200 hover:bg-surface-hover",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <span className={cn(isSelected ? "text-primary-400" : "text-slate-400")}>
                  {item.icon}
                </span>
                {isSelected && (
                  <span className="h-2 w-2 rounded-full bg-primary-400 shadow-[0_0_6px_#3b82f6]" />
                )}
              </div>
              <span className="text-xs font-bold text-slate-100">{item.label}</span>
              <span className="text-[10px] text-slate-400 leading-tight mt-0.5">
                {item.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
