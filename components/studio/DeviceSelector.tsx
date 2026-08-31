"use client";

import React from "react";
import { MediaDeviceInfoOption, VideoResolution } from "@/lib/types";
import { Camera, Mic, Sliders } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeviceSelectorProps {
  videoDevices: MediaDeviceInfoOption[];
  audioDevices: MediaDeviceInfoOption[];
  selectedVideoDeviceId: string;
  selectedAudioDeviceId: string;
  selectedResolution: VideoResolution;
  onSelectVideoDevice: (deviceId: string) => void;
  onSelectAudioDevice: (deviceId: string) => void;
  onSelectResolution: (res: VideoResolution) => void;
  disabled?: boolean;
}

export function DeviceSelector({
  videoDevices,
  audioDevices,
  selectedVideoDeviceId,
  selectedAudioDeviceId,
  selectedResolution,
  onSelectVideoDevice,
  onSelectAudioDevice,
  onSelectResolution,
  disabled = false,
}: DeviceSelectorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {/* Seletor de Câmera */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Camera className="w-3.5 h-3.5 text-accent-violet" />
          <span>Webcam</span>
        </label>
        <select
          value={selectedVideoDeviceId}
          disabled={disabled || videoDevices.length === 0}
          onChange={(e) => onSelectVideoDevice(e.target.value)}
          className={cn(
            "w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-xs text-slate-200 focus:border-primary-500 focus:outline-none",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {videoDevices.length === 0 ? (
            <option value="">Nenhuma câmera conectada</option>
          ) : (
            videoDevices.map((dev) => (
              <option key={dev.deviceId} value={dev.deviceId}>
                {dev.label || `Câmera (${dev.deviceId.slice(0, 6)})`}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Seletor de Microfone */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Mic className="w-3.5 h-3.5 text-green-400" />
          <span>Microfone</span>
        </label>
        <select
          value={selectedAudioDeviceId}
          disabled={disabled || audioDevices.length === 0}
          onChange={(e) => onSelectAudioDevice(e.target.value)}
          className={cn(
            "w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-xs text-slate-200 focus:border-primary-500 focus:outline-none",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {audioDevices.length === 0 ? (
            <option value="">Nenhum microfone conectado</option>
          ) : (
            audioDevices.map((dev) => (
              <option key={dev.deviceId} value={dev.deviceId}>
                {dev.label || `Microfone (${dev.deviceId.slice(0, 6)})`}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Seletor de Resolução */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Sliders className="w-3.5 h-3.5 text-primary-400" />
          <span>Resolução da Câmera</span>
        </label>
        <select
          value={selectedResolution}
          disabled={disabled}
          onChange={(e) => onSelectResolution(e.target.value as VideoResolution)}
          className={cn(
            "w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-xs text-slate-200 focus:border-primary-500 focus:outline-none",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <option value="1080p">Full HD (1080p @ 30fps)</option>
          <option value="720p">HD (720p @ 30fps) - Recomendado</option>
          <option value="480p">SD (480p @ 24fps) - Economia</option>
        </select>
      </div>
    </div>
  );
}
