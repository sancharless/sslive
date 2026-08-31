"use client";

import React, { useState } from "react";
import { Share2, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ShareButtonProps {
  title?: string;
}

export function ShareButton({ title = "San Charles — Ao Vivo" }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: "Acompanhe ao vivo a transmissão de San Charles!",
          url,
        });
        return;
      } catch (err) {
        // Se o usuário cancelar ou o browser recusar, fallback para clipboard
      }
    }

    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleShare}
      className="text-xs text-slate-300 hover:text-white"
      title="Compartilhar link da transmissão"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-green-400" />
          <span className="text-green-400">Link copiado!</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5 text-primary-400" />
          <span>Compartilhar</span>
        </>
      )}
    </Button>
  );
}
