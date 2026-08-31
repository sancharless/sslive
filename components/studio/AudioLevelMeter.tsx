"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioLevelMeterProps {
  mediaStream: MediaStream | null;
  isMuted: boolean;
  onToggleMute?: () => void;
  volumeMultiplier?: number;
  className?: string;
}

export function AudioLevelMeter({
  mediaStream,
  isMuted,
  onToggleMute,
  volumeMultiplier = 1,
  className,
}: AudioLevelMeterProps) {
  const [level, setLevel] = useState(0);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  useEffect(() => {
    if (!mediaStream || isMuted) {
      setLevel(0);
      return;
    }

    const audioTracks = mediaStream.getAudioTracks();
    if (audioTracks.length === 0 || !audioTracks[0].enabled) {
      setLevel(0);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioCtx();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(mediaStream);
      source.connect(analyser);
      sourceRef.current = source;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateMeter = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        // Escala normalizada de 0 a 100
        const normalized = Math.min(100, Math.round((average / 128) * 100 * volumeMultiplier));
        setLevel(normalized);

        animationFrameRef.current = requestAnimationFrame(updateMeter);
      };

      updateMeter();
    } catch (err) {
      console.warn("Web Audio API indisponível para o VU meter:", err);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [mediaStream, isMuted, volumeMultiplier]);

  // Define cor do medidor (verde -> amarelo -> vermelho)
  const getMeterColor = (val: number) => {
    if (val > 80) return "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]";
    if (val > 50) return "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.6)]";
    return "bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]";
  };

  return (
    <div className={cn("flex items-center gap-3 w-full", className)}>
      <button
        type="button"
        onClick={onToggleMute}
        className={cn(
          "p-2 rounded-xl border transition-all duration-200",
          isMuted
            ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
            : "bg-surface-elevated border-surface-border text-slate-200 hover:text-white"
        )}
        title={isMuted ? "Ativar microfone" : "Silenciar microfone"}
      >
        {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-green-400" />}
      </button>

      {/* Barra do Medidor VU */}
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>VU Meter</span>
          <span>{isMuted ? "MUTED" : `${level}%`}</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-white/10 p-[1px]">
          <div
            className={cn("h-full rounded-full transition-all duration-75", getMeterColor(level))}
            style={{ width: `${isMuted ? 0 : level}%` }}
          />
        </div>
      </div>
    </div>
  );
}
