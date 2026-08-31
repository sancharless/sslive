"use client";

import React, { useState } from "react";
import {
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Radio,
  Wifi,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PlayerControlsProps {
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  connectionQuality?: "excellent" | "good" | "poor";
  showAutoplayNotice?: boolean;
  onDismissAutoplayNotice?: () => void;
}

export function PlayerControls({
  isMuted,
  volume,
  onToggleMute,
  onVolumeChange,
  isFullscreen,
  onToggleFullscreen,
  connectionQuality = "excellent",
  showAutoplayNotice = false,
  onDismissAutoplayNotice,
}: PlayerControlsProps) {
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  const getQualityColor = () => {
    switch (connectionQuality) {
      case "excellent":
        return "text-green-400";
      case "good":
        return "text-yellow-400";
      case "poor":
        return "text-red-400";
      default:
        return "text-slate-400";
    }
  };

  return (
    <div className="w-full">
      {/* Banner flutuante de Autoplay / Desmutar */}
      {showAutoplayNotice && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 animate-bounce">
          <button
            onClick={() => {
              onToggleMute();
              if (onDismissAutoplayNotice) onDismissAutoplayNotice();
            }}
            className="flex items-center gap-2 rounded-full bg-primary-600/90 hover:bg-primary-500 text-white px-5 py-2.5 shadow-2xl backdrop-blur-md text-xs font-semibold uppercase tracking-wider border border-white/20 transition-all active:scale-95"
          >
            <Volume2 className="w-4 h-4 text-white animate-pulse" />
            <span>Clique para ativar o áudio da live</span>
          </button>
        </div>
      )}

      {/* Barra de Controles Inferior */}
      <div className="flex items-center justify-between gap-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 transition-opacity duration-300">
        {/* Esquerda: Volume e Mute */}
        <div
          className="flex items-center gap-2 relative"
          onMouseEnter={() => setShowVolumeSlider(true)}
          onMouseLeave={() => setShowVolumeSlider(false)}
        >
          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
            title={isMuted ? "Ativar som" : "Desativar som"}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-5 h-5 text-red-400" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          <div
            className={cn(
              "flex items-center transition-all duration-200 overflow-hidden",
              showVolumeSlider ? "w-24 opacity-100" : "w-0 opacity-0"
            )}
          >
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-20 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>
        </div>

        {/* Direita: Qualidade, Transmissão e Fullscreen */}
        <div className="flex items-center gap-3">
          {/* Indicador de Qualidade */}
          <div
            className="flex items-center gap-1.5 rounded-lg bg-black/40 border border-white/10 px-2.5 py-1 text-xs text-slate-300"
            title={`Qualidade da conexão: ${connectionQuality}`}
          >
            <Wifi className={cn("w-3.5 h-3.5", getQualityColor())} />
            <span className="capitalize text-[11px] font-medium hidden sm:inline">
              HD WebRTC
            </span>
          </div>

          {/* Botão de Tela Cheia */}
          <button
            onClick={onToggleFullscreen}
            className="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
            title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
          >
            {isFullscreen ? (
              <Minimize className="w-5 h-5" />
            ) : (
              <Maximize className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
