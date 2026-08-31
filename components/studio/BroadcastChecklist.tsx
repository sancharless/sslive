import React from "react";
import { CheckCircle2, AlertCircle, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface BroadcastChecklistProps {
  hasScreen: boolean;
  hasCamera: boolean;
  hasAudio: boolean;
  hasTitle: boolean;
  isOnline: boolean;
}

export function BroadcastChecklist({
  hasScreen,
  hasCamera,
  hasAudio,
  hasTitle,
  isOnline,
}: BroadcastChecklistProps) {
  const items = [
    {
      label: "Título da transmissão preenchido",
      ready: hasTitle,
      required: true,
    },
    {
      label: "Área de trabalho ou janela selecionada",
      ready: hasScreen,
      required: true,
    },
    {
      label: "Microfone ativado",
      ready: hasAudio,
      required: false,
    },
    {
      label: "Webcam ativada",
      ready: hasCamera,
      required: false,
    },
    {
      label: "Conexão com a internet estável",
      ready: isOnline,
      required: true,
    },
  ];

  return (
    <div className="rounded-2xl border border-surface-border bg-surface-elevated/50 p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-surface-border pb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Checklist de Transmissão
        </h4>
        <span className="text-[10px] text-slate-400">
          {items.filter((i) => i.ready).length}/{items.length} prontos
        </span>
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <span
              className={cn(
                "flex items-center gap-2",
                item.ready ? "text-slate-200" : "text-slate-400"
              )}
            >
              {item.ready ? (
                <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
              ) : (
                <AlertCircle
                  className={cn(
                    "w-4 h-4 shrink-0",
                    item.required ? "text-amber-400" : "text-slate-500"
                  )}
                />
              )}
              <span>{item.label}</span>
            </span>

            <span
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-md font-mono uppercase",
                item.ready
                  ? "bg-green-500/10 text-green-400"
                  : item.required
                  ? "bg-amber-500/10 text-amber-400"
                  : "bg-slate-800 text-slate-400"
              )}
            >
              {item.ready ? "Pronto" : item.required ? "Obrigatório" : "Opcional"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
