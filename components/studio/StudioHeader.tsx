"use client";

import React, { useEffect, useState } from "react";
import { formatDuration, cn } from "@/lib/utils";
import { Clock, Users, LogOut, Radio, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

interface StudioHeaderProps {
  isLive: boolean;
  startedAt: string | null;
  viewerCount: number;
  onLogout: () => void;
}

export function StudioHeader({
  isLive,
  startedAt,
  viewerCount,
  onLogout,
}: StudioHeaderProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isLive || !startedAt) {
      setElapsedSeconds(0);
      return;
    }

    const startTime = new Date(startedAt).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = Math.max(0, Math.floor((now - startTime) / 1000));
      setElapsedSeconds(diff);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [isLive, startedAt]);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-surface-border bg-surface/80 px-6 py-3.5 backdrop-blur-md">
      {/* Esquerda: Logo & Título */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-accent-violet shadow-md">
          <span className="text-xs font-black tracking-wider text-white">SC</span>
        </div>
        <div>
          <h1 className="text-sm font-bold text-white leading-none">Estúdio de Transmissão</h1>
          <p className="text-[11px] text-slate-400 mt-0.5">Painel Administrativo do Apresentador</p>
        </div>
      </div>

      {/* Centro: Cronômetro & Espectadores */}
      <div className="flex items-center gap-3">
        {isLive && (
          <>
            <div className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-3 py-1 text-xs font-mono text-slate-200">
              <Clock className="w-3.5 h-3.5 text-primary-400" />
              <span>{formatDuration(elapsedSeconds)}</span>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-3 py-1 text-xs text-slate-200">
              <Users className="w-3.5 h-3.5 text-green-400" />
              <span>{viewerCount} online</span>
            </div>
          </>
        )}
      </div>

      {/* Direita: Ver Página Pública & Logout */}
      <div className="flex items-center gap-2">
        <Link href="/" target="_blank" rel="noopener noreferrer">
          <Button variant="ghost" size="sm" className="text-xs gap-1.5 text-slate-300">
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Página Pública</span>
          </Button>
        </Link>

        <Button
          variant="outline"
          size="sm"
          onClick={onLogout}
          className="text-xs gap-1.5 text-slate-300 hover:text-red-400 hover:border-red-500/30"
          title="Sair do estúdio"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sair</span>
        </Button>
      </div>
    </header>
  );
}
