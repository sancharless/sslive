"use client";

import React, { useEffect, useRef } from "react";
import { BroadcastLayout } from "@/lib/types";
import { Monitor, Camera, PlusCircle, RefreshCw, Layers } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface StudioPreviewProps {
  screenStream: MediaStream | null;
  cameraStream: MediaStream | null;
  layout: BroadcastLayout;
  isLive: boolean;
  onSelectScreen?: () => void;
}

export function StudioPreview({
  screenStream,
  cameraStream,
  layout,
  isLive,
  onSelectScreen,
}: StudioPreviewProps) {
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (screenVideoRef.current) {
      screenVideoRef.current.srcObject = screenStream;
    }
  }, [screenStream]);

  useEffect(() => {
    if (cameraVideoRef.current) {
      cameraVideoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  const hasScreen = Boolean(screenStream && screenStream.getVideoTracks().length > 0);
  const hasCamera = Boolean(cameraStream && cameraStream.getVideoTracks().length > 0);

  return (
    <div className="relative w-full aspect-video min-h-[380px] sm:min-h-[440px] rounded-3xl overflow-hidden border-2 border-surface-border bg-slate-950 shadow-2xl transition-all">
      {/* Badge de Modo Preview ou Ao Vivo */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
        {isLive ? (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 border border-emerald-400 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-emerald-900/50">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
            </span>
            <span>TRANSMITINDO AO VIVO</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-elevated/90 border border-surface-border px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-slate-300 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-amber-400"></span>
            <span>PRÉ-VISUALIZAÇÃO</span>
          </div>
        )}
      </div>

      {/* Botão Flutuante de Troca de Janela quando a tela já está ativa */}
      {hasScreen && onSelectScreen && (
        <button
          onClick={onSelectScreen}
          className="absolute top-3 right-3 z-20 inline-flex items-center gap-2 rounded-xl bg-surface-elevated/90 hover:bg-surface-hover border border-surface-border px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md shadow-lg transition-all active:scale-95"
          title="Trocar janela ou tela compartilhada"
        >
          <RefreshCw className="w-3.5 h-3.5 text-primary-400" />
          <span>Trocar Janela/Tela</span>
        </button>
      )}

      {/* Renderização conforme o layout escolhido */}
      <div className="relative h-full w-full flex items-center justify-center bg-black">
        {/* LAYOUT 1: Tela em destaque + Webcam PiP */}
        {layout === "screen-focus" && (
          <div className="relative h-full w-full flex items-center justify-center">
            <video
              ref={screenVideoRef}
              autoPlay
              muted
              playsInline
              className={cn("h-full w-full object-contain", !hasScreen && "hidden")}
            />

            {!hasScreen && (
              <div className="flex flex-col items-center justify-center text-center p-6 max-w-md animate-fade-in">
                <div className="relative mb-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-primary-600/30 via-primary-500/20 to-accent-violet/30 border border-primary-500/40 shadow-2xl backdrop-blur-md">
                    <Monitor className="w-10 h-10 text-primary-400 animate-pulse" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                  Nenhuma janela ou tela conectada
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">
                  Adicione sua tela inteira, uma janela específica de aplicativo ou uma guia do navegador para transmitir.
                </p>

                {onSelectScreen && (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={onSelectScreen}
                    className="gap-2.5 px-7 py-3.5 text-sm sm:text-base font-bold bg-gradient-to-r from-primary-600 via-blue-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 shadow-xl shadow-primary-900/50 scale-105 transition-transform active:scale-95"
                  >
                    <PlusCircle className="w-5 h-5 text-white" />
                    <span>ADICIONAR JANELA DE TRANSMISSÃO</span>
                  </Button>
                )}
              </div>
            )}

            {/* Webcam PiP */}
            <div
              className={cn(
                "absolute bottom-4 right-4 z-10 w-36 sm:w-48 md:w-56 aspect-video overflow-hidden rounded-2xl border-2 border-primary-500/50 bg-surface-elevated shadow-2xl backdrop-blur-md",
                !hasCamera && "hidden"
              )}
            >
              <video
                ref={cameraVideoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}

        {/* LAYOUT 2: Webcam em destaque + Tela em PiP */}
        {layout === "camera-focus" && (
          <div className="relative h-full w-full flex items-center justify-center">
            <video
              ref={cameraVideoRef}
              autoPlay
              muted
              playsInline
              className={cn("h-full w-full object-cover", !hasCamera && "hidden")}
            />
            {!hasCamera && (
              <div className="flex flex-col items-center text-slate-500 gap-2">
                <Camera className="w-10 h-10 stroke-[1.5]" />
                <p className="text-xs">Webcam desligada</p>
              </div>
            )}

            {/* Tela PiP */}
            <div
              className={cn(
                "absolute bottom-4 right-4 z-10 w-44 sm:w-56 md:w-64 aspect-video overflow-hidden rounded-2xl border-2 border-primary-500/50 bg-surface-elevated shadow-2xl backdrop-blur-md",
                !hasScreen && "hidden"
              )}
            >
              <video
                ref={screenVideoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-contain bg-black"
              />
            </div>
          </div>
        )}

        {/* LAYOUT 3: Somente Tela */}
        {layout === "screen-only" && (
          <div className="relative h-full w-full flex items-center justify-center">
            <video
              ref={screenVideoRef}
              autoPlay
              muted
              playsInline
              className={cn("h-full w-full object-contain", !hasScreen && "hidden")}
            />
            {!hasScreen && (
              <div className="flex flex-col items-center text-center p-6">
                <Monitor className="w-12 h-12 text-primary-400 mb-3" />
                <p className="text-sm font-semibold text-white mb-4">Nenhuma tela selecionada</p>
                {onSelectScreen && (
                  <Button variant="primary" size="md" onClick={onSelectScreen} className="font-bold">
                    <PlusCircle className="w-4 h-4 mr-1.5" />
                    Adicionar Janela de Transmissão
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* LAYOUT 4: Somente Câmera */}
        {layout === "camera-only" && (
          <div className="relative h-full w-full flex items-center justify-center">
            <video
              ref={cameraVideoRef}
              autoPlay
              muted
              playsInline
              className={cn("h-full w-full object-cover", !hasCamera && "hidden")}
            />
            {!hasCamera && (
              <div className="flex flex-col items-center text-slate-500 gap-2">
                <Camera className="w-10 h-10 stroke-[1.5]" />
                <p className="text-xs">Webcam desligada</p>
              </div>
            )}
          </div>
        )}

        {/* LAYOUT 5: Lado a Lado */}
        {layout === "side-by-side" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 h-full w-full gap-2 p-2 bg-black">
            <div className="relative flex items-center justify-center rounded-2xl overflow-hidden bg-surface-elevated/40 border border-white/5">
              <video
                ref={screenVideoRef}
                autoPlay
                muted
                playsInline
                className={cn("h-full w-full object-contain", !hasScreen && "hidden")}
              />
              {!hasScreen && (
                <div className="flex flex-col items-center text-center p-4">
                  <Monitor className="w-8 h-8 text-primary-400 mb-2" />
                  <p className="text-xs text-slate-300 mb-2">Tela desligada</p>
                  {onSelectScreen && (
                    <Button variant="outline" size="sm" onClick={onSelectScreen} className="text-xs">
                      + Adicionar Janela
                    </Button>
                  )}
                </div>
              )}
            </div>

            <div className="relative flex items-center justify-center rounded-2xl overflow-hidden bg-surface-elevated/40 border border-white/5">
              <video
                ref={cameraVideoRef}
                autoPlay
                muted
                playsInline
                className={cn("h-full w-full object-cover", !hasCamera && "hidden")}
              />
              {!hasCamera && (
                <div className="flex flex-col items-center text-slate-500 gap-1">
                  <Camera className="w-6 h-6" />
                  <p className="text-[10px]">Câmera desligada</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
