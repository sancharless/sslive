"use client";

import React, { useState } from "react";
import { Radio, RefreshCw, Sparkles, Youtube, Twitter, Github, Linkedin, Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LiveStatusBadge } from "./LiveStatusBadge";

interface OfflineScreenProps {
  onRefresh?: () => void;
  isChecking?: boolean;
}

export function OfflineScreen({ onRefresh, isChecking = false }: OfflineScreenProps) {
  const [notified, setNotified] = useState(false);

  return (
    <div className="relative flex min-h-[68vh] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-surface-border bg-gradient-to-b from-surface-elevated/70 via-surface/60 to-background/90 p-8 text-center backdrop-blur-xl shadow-2xl">
      {/* Luz ambiente de fundo */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-72 rounded-full bg-primary-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-accent-violet/10 blur-3xl" />

      {/* Monograma SC Sofisticado */}
      <div className="relative mb-6">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-primary-500/30 bg-gradient-to-br from-primary-600/20 via-surface-elevated to-surface shadow-xl shadow-primary-900/30 backdrop-blur-md">
          <span className="bg-gradient-to-r from-blue-400 via-primary-300 to-indigo-200 bg-clip-text text-3xl font-black tracking-widest text-transparent select-none">
            SC
          </span>
          <div className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
            <span className="h-2 w-2 rounded-full bg-slate-500"></span>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="mb-4">
        <LiveStatusBadge status="offline" />
      </div>

      {/* Título & Mensagem */}
      <h2 className="mb-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
        Nenhuma transmissão ao vivo neste momento
      </h2>
      <p className="max-w-md text-sm sm:text-base text-slate-400 leading-relaxed">
        A próxima transmissão aparecerá automaticamente nesta página assim que o apresentador iniciar.
      </p>

      {/* Indicador de detecção automática */}
      <div className="mt-6 flex items-center gap-2 rounded-full bg-surface-elevated/90 border border-surface-border px-4 py-2 text-xs text-slate-300 shadow-inner">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
        </span>
        <span>Aguardando sinal em tempo real...</span>
      </div>

      {/* Botões de Ação */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="secondary"
          size="md"
          onClick={onRefresh}
          isLoading={isChecking}
          className="text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? "animate-spin" : ""}`} />
          <span>Verificar agora</span>
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={() => setNotified(true)}
          className="text-xs"
        >
          <Bell className="w-3.5 h-3.5 text-primary-400" />
          <span>{notified ? "Notificações ativadas!" : "Lembrar de próximas lives"}</span>
        </Button>
      </div>

      {/* Área de Redes Sociais */}
      <div className="mt-12 border-t border-surface-border/80 pt-6 w-full max-w-sm">
        <p className="text-xs uppercase tracking-widest text-slate-500 font-medium mb-3">
          Acompanhe nas redes
        </p>
        <div className="flex items-center justify-center gap-4 text-slate-400">
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-surface-elevated/60 border border-surface-border hover:text-red-400 hover:border-red-500/30 transition-colors"
            title="YouTube"
          >
            <Youtube className="w-4 h-4" />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-surface-elevated/60 border border-surface-border hover:text-sky-400 hover:border-sky-500/30 transition-colors"
            title="Twitter / X"
          >
            <Twitter className="w-4 h-4" />
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-surface-elevated/60 border border-surface-border hover:text-white hover:border-white/30 transition-colors"
            title="GitHub"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-surface-elevated/60 border border-surface-border hover:text-blue-400 hover:border-blue-500/30 transition-colors"
            title="LinkedIn"
          >
            <Linkedin className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
