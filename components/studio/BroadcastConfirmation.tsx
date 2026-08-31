"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ShieldAlert, Check, Radio } from "lucide-react";

interface BroadcastConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isStarting?: boolean;
}

export function BroadcastConfirmation({
  isOpen,
  onClose,
  onConfirm,
  isStarting = false,
}: BroadcastConfirmationProps) {
  const [isChecked, setIsChecked] = useState(false);

  const handleStart = () => {
    if (isChecked) {
      onConfirm();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Aviso Importante de Privacidade e Segurança"
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-amber-300">
          <ShieldAlert className="w-6 h-6 shrink-0 text-amber-400 mt-0.5" />
          <p className="text-xs sm:text-sm leading-relaxed">
            Você está prestes a transmitir publicamente a tela, a câmera e o áudio selecionados.
            Verifique se não existem informações pessoais, senhas, mensagens privadas ou dados
            confidenciais visíveis na sua tela.
          </p>
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <p className="font-semibold text-slate-200">Recomendações antes de ir ao ar:</p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>Feche abas de e-mails, bancos e aplicativos de mensagens.</li>
            <li>Desative notificações pop-up do Windows.</li>
            <li>Garanta que o microfone selecionado é o correto.</li>
          </ul>
        </div>

        <label className="flex items-start gap-3 p-3 rounded-xl bg-surface border border-surface-border cursor-pointer select-none hover:bg-surface-hover transition-colors">
          <input
            type="checkbox"
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-800 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-xs font-medium text-slate-200">
            Confirmo que revisei o conteúdo e que estou ciente de que a transmissão será pública.
          </span>
        </label>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isStarting}>
            Cancelar
          </Button>
          <Button
            variant="live"
            size="sm"
            onClick={handleStart}
            disabled={!isChecked || isStarting}
            isLoading={isStarting}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Iniciar transmissão</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
