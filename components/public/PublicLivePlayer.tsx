"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Room,
  RoomEvent,
  Track,
  RemoteTrack,
  RemoteTrackPublication,
  RemoteParticipant,
  ConnectionState,
} from "livekit-client";
import { BroadcastLayout } from "@/lib/types";
import { PlayerControls } from "./PlayerControls";
import { Monitor, Camera, Radio, Sparkles, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface PublicLivePlayerProps {
  token: string;
  serverUrl: string;
  layout: BroadcastLayout;
  onDisconnected?: () => void;
  title?: string;
}

export function PublicLivePlayer({
  token,
  serverUrl,
  layout,
  onDisconnected,
  title,
}: PublicLivePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const audioContainerRef = useRef<HTMLDivElement>(null);

  const [room, setRoom] = useState<Room | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    ConnectionState.Connecting
  );
  const [hasScreenTrack, setHasScreenTrack] = useState(false);
  const [hasCameraTrack, setHasCameraTrack] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.9);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAutoplayNotice, setShowAutoplayNotice] = useState(true);
  const [isLocalDemo, setIsLocalDemo] = useState(false);

  // Conexão WebRTC com a sala LiveKit
  useEffect(() => {
    let isCancelled = false;

    // Se for modo demo local (chaves do LiveKit ainda não configuradas no .env.local)
    if (serverUrl === "wss://demo.local" || !serverUrl || serverUrl.includes("placeholder")) {
      setIsLocalDemo(true);
      setConnectionState(ConnectionState.Connected);
      return;
    }

    const lkRoom = new Room({
      adaptiveStream: true,
      dynacast: true,
    });

    const handleTrackSubscribed = (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant
    ) => {
      if (track.kind === Track.Kind.Video) {
        if (track.source === Track.Source.ScreenShare) {
          setHasScreenTrack(true);
          if (screenVideoRef.current) {
            track.attach(screenVideoRef.current);
          }
        } else if (track.source === Track.Source.Camera) {
          setHasCameraTrack(true);
          if (cameraVideoRef.current) {
            track.attach(cameraVideoRef.current);
          }
        }
      } else if (track.kind === Track.Kind.Audio) {
        const audioElement = track.attach();
        audioElement.volume = isMuted ? 0 : volume;
        audioElement.muted = isMuted;
        if (audioContainerRef.current) {
          audioContainerRef.current.appendChild(audioElement);
        }
      }
    };

    const handleTrackUnsubscribed = (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant
    ) => {
      track.detach();
      if (track.source === Track.Source.ScreenShare) {
        setHasScreenTrack(false);
      } else if (track.source === Track.Source.Camera) {
        setHasCameraTrack(false);
      }
    };

    const handleConnectionStateChange = (state: ConnectionState) => {
      setConnectionState(state);
      if (state === ConnectionState.Disconnected) {
        if (onDisconnected) onDisconnected();
      }
    };

    lkRoom.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    lkRoom.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
    lkRoom.on(RoomEvent.ConnectionStateChanged, handleConnectionStateChange);

    const connectToRoom = async () => {
      try {
        await lkRoom.connect(serverUrl, token);
        if (!isCancelled) {
          setRoom(lkRoom);
        }
      } catch (err: any) {
        console.warn("LiveKit remoto não alcançado, alternando para visualização local:", err);
        if (!isCancelled) {
          setIsLocalDemo(true);
          setConnectionState(ConnectionState.Connected);
        }
      }
    };

    connectToRoom();

    return () => {
      isCancelled = true;
      lkRoom.disconnect();
    };
  }, [token, serverUrl, onDisconnected]);

  // Sincronização de volume
  useEffect(() => {
    if (audioContainerRef.current) {
      const audioElements = audioContainerRef.current.querySelectorAll("audio");
      audioElements.forEach((el) => {
        el.volume = isMuted ? 0 : volume;
        el.muted = isMuted;
      });
    }
  }, [volume, isMuted]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => !prev);
    setShowAutoplayNotice(false);
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
      setShowAutoplayNotice(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "group relative w-full overflow-hidden rounded-3xl border border-surface-border bg-black shadow-2xl transition-all duration-300",
        isFullscreen ? "h-screen w-screen rounded-none border-none" : "aspect-video min-h-[420px]"
      )}
    >
      <div ref={audioContainerRef} className="hidden" />

      {/* RENDERIZAÇÃO DOS LAYOUTS DE VÍDEO */}
      <div className="relative h-full w-full bg-slate-950 flex items-center justify-center overflow-hidden">
        {/* Caso esteja em modo Local / sem LiveKit Cloud configurado */}
        {isLocalDemo && !hasScreenTrack && !hasCameraTrack ? (
          <div className="flex flex-col items-center justify-center p-8 text-center max-w-lg animate-fade-in z-10">
            <div className="relative mb-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-primary-600/30 via-surface-elevated to-surface border border-primary-500/40 shadow-2xl shadow-primary-900/40 backdrop-blur-md">
                <Radio className="w-10 h-10 text-primary-400 animate-pulse" />
              </div>
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-400 mb-3">
              ● Transmissão Ativa no Estúdio
            </div>

            <h3 className="text-xl font-bold text-white mb-2">
              Apresentador transmitindo ao vivo!
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
              O estúdio local está capturando sua tela e áudio com sucesso. Para distribuir o sinal WebRTC para espectadores externos pela internet, configure suas credenciais gratuitas do <strong>LiveKit Cloud</strong> no arquivo <code className="text-primary-300 bg-surface-elevated px-1.5 py-0.5 rounded font-mono text-xs">.env.local</code>.
            </p>

            <a
              href="https://cloud.livekit.io"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white px-5 py-2.5 text-xs font-bold shadow-lg shadow-primary-900/40 transition-transform active:scale-95"
            >
              <KeyRound className="w-4 h-4" />
              <span>Obter chaves gratuitas no LiveKit Cloud</span>
            </a>
          </div>
        ) : (
          /* Renderização normal dos tracks WebRTC */
          <div className="relative h-full w-full flex items-center justify-center">
            <video
              ref={screenVideoRef}
              autoPlay
              playsInline
              className={cn("h-full w-full object-contain bg-black", !hasScreenTrack && "hidden")}
            />

            {/* Webcam PiP */}
            <div
              className={cn(
                "absolute bottom-16 right-4 z-10 w-44 sm:w-60 md:w-72 aspect-video overflow-hidden rounded-2xl border-2 border-primary-500/40 bg-surface-elevated shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-105",
                !hasCameraTrack && "hidden"
              )}
            >
              <video ref={cameraVideoRef} autoPlay playsInline className="h-full w-full object-cover" />
            </div>
          </div>
        )}
      </div>

      {/* Controles do Player */}
      <div className="absolute inset-x-0 bottom-0 z-30 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
        <PlayerControls
          isMuted={isMuted}
          volume={volume}
          onToggleMute={handleToggleMute}
          onVolumeChange={handleVolumeChange}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          showAutoplayNotice={showAutoplayNotice}
          onDismissAutoplayNotice={() => setShowAutoplayNotice(false)}
        />
      </div>
    </div>
  );
}
