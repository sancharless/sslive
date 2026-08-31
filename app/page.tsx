"use client";

export const dynamic = "force-dynamic";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { BroadcastState } from "@/lib/types";
import { PublicLivePlayer } from "@/components/public/PublicLivePlayer";
import { OfflineScreen } from "@/components/public/OfflineScreen";
import { LiveStatusBadge } from "@/components/public/LiveStatusBadge";
import { ViewerCounter } from "@/components/public/ViewerCounter";
import { ShareButton } from "@/components/public/ShareButton";
import { formatDuration } from "@/lib/utils";
import { Clock, ShieldCheck, Lock } from "lucide-react";
import Link from "next/link";

export default function PublicLivePage() {
  const [broadcast, setBroadcast] = useState<BroadcastState | null>(null);
  const [livekitToken, setLivekitToken] = useState<string | null>(null);
  const [livekitUrl, setLivekitUrl] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const fetchingTokenRef = useRef(false);
  const supabase = createClient();

  // 1. Busca de Status da Transmissão
  const fetchBroadcastStatus = useCallback(async () => {
    try {
      setIsChecking(true);
      const res = await fetch("/api/live/status", { cache: "no-store" });
      if (res.ok) {
        const data: BroadcastState = await res.json();
        setBroadcast((prev) => {
          // Atualiza apenas se houver mudança real de status ou layout para evitar re-renders desnecessários
          if (
            !prev ||
            prev.status !== data.status ||
            prev.layout !== data.layout ||
            prev.viewer_count !== data.viewer_count ||
            prev.title !== data.title
          ) {
            return data;
          }
          return prev;
        });
      }
    } catch (err) {
      console.warn("Erro ao buscar status da transmissão:", err);
    } finally {
      setIsChecking(false);
    }
  }, []);

  // 2. Inscrição e Polling Seguro
  useEffect(() => {
    fetchBroadcastStatus();

    // Polling a cada 6 segundos para verificar mudanças de status/layout
    const interval = setInterval(fetchBroadcastStatus, 6000);

    return () => {
      clearInterval(interval);
    };
  }, [fetchBroadcastStatus]);

  // 3. Obtenção Estável do Token de Viewer (Apenas quando entrar ao vivo e não tiver token ainda)
  useEffect(() => {
    if (broadcast?.status === "live") {
      if (livekitToken || fetchingTokenRef.current) return;

      fetchingTokenRef.current = true;

      const getViewerToken = async () => {
        try {
          const res = await fetch("/api/livekit/token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              role: "viewer",
              roomName: broadcast.room_name || "san-charles-live",
            }),
          });

          if (res.ok) {
            const data = await res.json();
            setLivekitToken(data.token);
            setLivekitUrl(data.livekitUrl);
          }
        } catch (err) {
          console.error("Erro ao obter token de espectador:", err);
        } finally {
          fetchingTokenRef.current = false;
        }
      };

      getViewerToken();
    } else {
      setLivekitToken(null);
      setLivekitUrl(null);
      fetchingTokenRef.current = false;
    }
  }, [broadcast?.status, broadcast?.room_name, livekitToken]);

  // 4. Cronômetro da Live
  useEffect(() => {
    if (broadcast?.status !== "live" || !broadcast.started_at) {
      setElapsedTime(0);
      return;
    }

    const startTime = new Date(broadcast.started_at).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = Math.max(0, Math.floor((now - startTime) / 1000));
      setElapsedTime(diff);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [broadcast?.status, broadcast?.started_at]);

  const handleDisconnected = useCallback(() => {
    fetchBroadcastStatus();
  }, [fetchBroadcastStatus]);

  const isLiveActive = broadcast?.status === "live";

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col selection:bg-primary-600 selection:text-white">
      {/* Luz ambiente de topo */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[700px] rounded-full bg-primary-600/10 blur-[120px]" />

      {/* Header Público */}
      <header className="relative z-10 border-b border-surface-border bg-surface/80 backdrop-blur-md px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo e Nome do Portal */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 via-primary-500 to-accent-violet shadow-lg shadow-primary-900/30 group-hover:scale-105 transition-transform duration-200">
              <span className="text-xs font-black tracking-widest text-white">SC</span>
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                San Charles
                <span className="text-xs font-normal text-slate-400">| Ao Vivo</span>
              </h1>
              <p className="text-[11px] text-slate-400">Portal Oficial de Transmissões</p>
            </div>
          </Link>

          {/* Status e Ações */}
          <div className="flex items-center gap-3">
            <LiveStatusBadge status={broadcast?.status || "offline"} />
            <ShareButton title={broadcast?.title} />
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col justify-center">
        {isLiveActive && livekitToken && livekitUrl ? (
          <div className="space-y-6 animate-fade-in">
            {/* Player Principal */}
            <div className="w-full">
              <PublicLivePlayer
                token={livekitToken}
                serverUrl={livekitUrl}
                layout={broadcast.layout}
                title={broadcast.title}
                onDisconnected={handleDisconnected}
              />
            </div>

            {/* Informações da Transmissão */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-surface-border bg-surface/90 p-6 backdrop-blur-md shadow-xl">
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 animate-pulse shadow-sm shadow-emerald-950">
                    ● AO VIVO AGORA
                  </span>
                  {broadcast.started_at && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {formatDuration(elapsedTime)}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {broadcast.title}
                </h2>
                {broadcast.description && (
                  <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
                    {broadcast.description}
                  </p>
                )}
              </div>

              {/* Contadores e Badge de Privacidade */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                <ViewerCounter count={broadcast.viewer_count} />

                <div className="flex items-center gap-1.5 rounded-full bg-slate-900/80 border border-surface-border px-3 py-1 text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Transmissão pública gratuita</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-4xl mx-auto py-4">
            <OfflineScreen onRefresh={fetchBroadcastStatus} isChecking={isChecking} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-surface-border/60 py-6 px-4 sm:px-8 text-center text-xs text-slate-500 bg-surface/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} San Charles — Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-primary-400 transition-colors p-1"
            >
              <Lock className="w-3 h-3" />
              <span>Estúdio do Apresentador</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
