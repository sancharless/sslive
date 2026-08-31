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
import { Monitor, Camera, Radio, Loader2, AlertCircle } from "lucide-react";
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
  const onDisconnectedRef = useRef(onDisconnected);

  const [connectionState, setConnectionState] = useState<ConnectionState>(
    ConnectionState.Connecting
  );
  const [hasScreenTrack, setHasScreenTrack] = useState(false);
  const [hasCameraTrack, setHasCameraTrack] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.9);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAutoplayNotice, setShowAutoplayNotice] = useState(true);

  // Mantém a ref do onDisconnected sempre atualizada sem disparar re-render do useEffect WebRTC
  useEffect(() => {
    onDisconnectedRef.current = onDisconnected;
  }, [onDisconnected]);

  // Conexão WebRTC com a sala LiveKit (executada APENAS quando token ou serverUrl mudarem)
  useEffect(() => {
    if (!token || !serverUrl || serverUrl === "wss://demo.local") {
      return;
    }

    let isCleanedUp = false;

    const lkRoom = new Room({
      adaptiveStream: true,
      dynacast: true,
    });

    const attachTrack = (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant
    ) => {
      if (track.kind === Track.Kind.Video) {
        if (
          track.source === Track.Source.ScreenShare ||
          publication.trackName?.includes("screen")
        ) {
          setHasScreenTrack(true);
          if (screenVideoRef.current) {
            track.attach(screenVideoRef.current);
            screenVideoRef.current.play().catch(() => {});
          }
        } else {
          // Camera
          setHasCameraTrack(true);
          if (cameraVideoRef.current) {
            track.attach(cameraVideoRef.current);
            cameraVideoRef.current.play().catch(() => {});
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

    const detachTrack = (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant
    ) => {
      track.detach();
      if (
        track.source === Track.Source.ScreenShare ||
        publication.trackName?.includes("screen")
      ) {
        setHasScreenTrack(false);
      } else {
        setHasCameraTrack(false);
      }
    };

    lkRoom.on(RoomEvent.TrackSubscribed, attachTrack);
    lkRoom.on(RoomEvent.TrackUnsubscribed, detachTrack);
    lkRoom.on(RoomEvent.ConnectionStateChanged, (state) => {
      setConnectionState(state);
      if (state === ConnectionState.Disconnected && onDisconnectedRef.current) {
        onDisconnectedRef.current();
      }
    });

    const connectToRoom = async () => {
      try {
        await lkRoom.connect(serverUrl, token);
        if (isCleanedUp) {
          lkRoom.disconnect();
          return;
        }

        setConnectionState(ConnectionState.Connected);

        // Anexa tracks de participantes já conectados
        lkRoom.remoteParticipants.forEach((participant) => {
          participant.trackPublications.forEach((pub) => {
            if (pub.track) {
              attachTrack(pub.track as RemoteTrack, pub as any, participant);
            }
          });
        });
      } catch (err: any) {
        console.error("Erro ao conectar à sala LiveKit:", err);
      }
    };

    connectToRoom();

    return () => {
      isCleanedUp = true;
      lkRoom.disconnect();
    };
  }, [token, serverUrl]);

  // Sincronização de volume em tracks de áudio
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

      {/* Loading de conexão */}
      {connectionState === ConnectionState.Connecting && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-surface-elevated/90 backdrop-blur-md text-white">
          <Loader2 className="w-10 h-10 animate-spin text-emerald-500 mb-3" />
          <p className="text-sm font-medium text-slate-300">Conectando à transmissão estável...</p>
        </div>
      )}

      {/* RENDERIZAÇÃO DOS VÍDEOS */}
      <div className="relative h-full w-full bg-slate-950 flex items-center justify-center overflow-hidden">
        {/* LAYOUT 1: Tela em destaque + Webcam PiP */}
        {layout === "screen-focus" && (
          <div className="relative h-full w-full flex items-center justify-center bg-black">
            <video
              ref={screenVideoRef}
              autoPlay
              playsInline
              muted
              className={cn("h-full w-full object-contain bg-black", !hasScreenTrack && "hidden")}
            />

            {!hasScreenTrack && (
              <div className="flex flex-col items-center justify-center text-slate-500 gap-2">
                <Monitor className="w-12 h-12 stroke-[1.5]" />
                <p className="text-xs">Aguardando compartilhamento de tela do apresentador...</p>
              </div>
            )}

            {/* Webcam PiP */}
            <div
              className={cn(
                "absolute bottom-16 right-4 z-10 w-44 sm:w-60 md:w-72 aspect-video overflow-hidden rounded-2xl border-2 border-emerald-500/40 bg-surface-elevated shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-105",
                !hasCameraTrack && "hidden"
              )}
            >
              <video
                ref={cameraVideoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}

        {/* LAYOUT 2: Webcam em destaque + Tela em PiP */}
        {layout === "camera-focus" && (
          <div className="relative h-full w-full flex items-center justify-center bg-black">
            <video
              ref={cameraVideoRef}
              autoPlay
              playsInline
              muted
              className={cn("h-full w-full object-cover bg-black", !hasCameraTrack && "hidden")}
            />

            {!hasCameraTrack && (
              <div className="flex flex-col items-center text-slate-500 gap-2">
                <Camera className="w-12 h-12 stroke-[1.5]" />
                <p className="text-xs">Aguardando câmera do apresentador...</p>
              </div>
            )}

            {/* Tela PiP */}
            <div
              className={cn(
                "absolute bottom-16 right-4 z-10 w-52 sm:w-72 md:w-80 aspect-video overflow-hidden rounded-2xl border-2 border-emerald-500/40 bg-surface-elevated shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-105",
                !hasScreenTrack && "hidden"
              )}
            >
              <video
                ref={screenVideoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-contain bg-black"
              />
            </div>
          </div>
        )}

        {/* LAYOUT 3: Somente Tela */}
        {layout === "screen-only" && (
          <div className="relative h-full w-full flex items-center justify-center bg-black">
            <video
              ref={screenVideoRef}
              autoPlay
              playsInline
              muted
              className={cn("h-full w-full object-contain bg-black", !hasScreenTrack && "hidden")}
            />
            {!hasScreenTrack && (
              <div className="flex flex-col items-center text-slate-500 gap-2">
                <Monitor className="w-12 h-12 stroke-[1.5]" />
                <p className="text-xs">Aguardando compartilhamento de tela...</p>
              </div>
            )}
          </div>
        )}

        {/* LAYOUT 4: Somente Câmera */}
        {layout === "camera-only" && (
          <div className="relative h-full w-full flex items-center justify-center bg-black">
            <video
              ref={cameraVideoRef}
              autoPlay
              playsInline
              muted
              className={cn("h-full w-full object-cover bg-black", !hasCameraTrack && "hidden")}
            />
            {!hasCameraTrack && (
              <div className="flex flex-col items-center text-slate-500 gap-2">
                <Camera className="w-12 h-12 stroke-[1.5]" />
                <p className="text-xs">Aguardando câmera do apresentador...</p>
              </div>
            )}
          </div>
        )}

        {/* LAYOUT 5: Lado a Lado */}
        {layout === "side-by-side" && (
          <div className="grid grid-cols-1 md:grid-cols-2 h-full w-full gap-2 p-2 bg-black">
            <div className="relative flex items-center justify-center rounded-2xl overflow-hidden bg-surface-elevated/40 border border-white/5">
              <video
                ref={screenVideoRef}
                autoPlay
                playsInline
                muted
                className={cn("h-full w-full object-contain", !hasScreenTrack && "hidden")}
              />
              {!hasScreenTrack && (
                <div className="flex flex-col items-center text-slate-500 gap-1">
                  <Monitor className="w-8 h-8" />
                  <p className="text-[11px]">Tela offline</p>
                </div>
              )}
            </div>

            <div className="relative flex items-center justify-center rounded-2xl overflow-hidden bg-surface-elevated/40 border border-white/5">
              <video
                ref={cameraVideoRef}
                autoPlay
                playsInline
                muted
                className={cn("h-full w-full object-cover", !hasCameraTrack && "hidden")}
              />
              {!hasCameraTrack && (
                <div className="flex flex-col items-center text-slate-500 gap-1">
                  <Camera className="w-8 h-8" />
                  <p className="text-[11px]">Câmera offline</p>
                </div>
              )}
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
