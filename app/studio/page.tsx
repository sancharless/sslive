"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Room, RoomEvent, LocalTrackPublication, Track, ConnectionState } from "livekit-client";
import { BroadcastLayout, MediaDeviceInfoOption, VideoResolution } from "@/lib/types";
import { VIDEO_PRESETS, DEFAULT_ROOM_NAME } from "@/lib/livekit";
import { StudioHeader } from "@/components/studio/StudioHeader";
import { StudioPreview } from "@/components/studio/StudioPreview";
import { DeviceSelector } from "@/components/studio/DeviceSelector";
import { LayoutSelector } from "@/components/studio/LayoutSelector";
import { AudioLevelMeter } from "@/components/studio/AudioLevelMeter";
import { BroadcastChecklist } from "@/components/studio/BroadcastChecklist";
import { ConnectionQuality } from "@/components/studio/ConnectionQuality";
import { BroadcastConfirmation } from "@/components/studio/BroadcastConfirmation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  Monitor,
  Camera,
  Mic,
  Radio,
  PowerOff,
  AlertTriangle,
  Settings2,
  CheckCircle,
  Loader2,
  Volume2,
} from "lucide-react";

export default function StudioPage() {
  const router = useRouter();
  const supabase = createClient();

  // Estados de Autenticação e Usuário
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Estados dos Streams de Mídia Locais
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);

  // Dispositivos e Configurações
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfoOption[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfoOption[]>([]);
  const [selectedVideoDeviceId, setSelectedVideoDeviceId] = useState<string>("");
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState<string>("");
  const [selectedResolution, setSelectedResolution] = useState<VideoResolution>("720p");

  // Controles de Transmissão
  const [isLive, setIsLive] = useState(false);
  const [layout, setLayout] = useState<BroadcastLayout>("screen-focus");
  const [title, setTitle] = useState("San Charles — Transmissão Ao Vivo");
  const [description, setDescription] = useState(
    "Acompanhe o compartilhamento de tela e tutoriais ao vivo."
  );
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [viewerCount, setViewerCount] = useState(0);

  // Estados de Mute
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraMuted, setIsCameraMuted] = useState(false);

  // Status de Conexão e Modais
  const [connectionQuality, setConnectionQuality] = useState<"excellent" | "good" | "poor" | "disconnected">("excellent");
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Instância da sala LiveKit
  const livekitRoomRef = useRef<Room | null>(null);

  // 1. Verificação de Autenticação
  useEffect(() => {
    const verifyAuth = async () => {
      // Verifica sessão local de dev
      const isDevSession = localStorage.getItem("sc_dev_admin_session") === "true";
      if (isDevSession) {
        setUserEmail("admin@sancharles.com");
        setIsAuthenticated(true);
        return;
      }

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error || !session) {
        router.replace("/studio/login");
        return;
      }

      setUserEmail(session.user.email || null);
      setIsAuthenticated(true);
    };

    verifyAuth();
  }, [router, supabase]);

  // 2. Enumeração de dispositivos de mídia
  const refreshDevices = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;

      const devices = await navigator.mediaDevices.enumerateDevices();

      const vDevs: MediaDeviceInfoOption[] = devices
        .filter((d) => d.kind === "videoinput")
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Câmera ${index + 1}`,
        }));

      const aDevs: MediaDeviceInfoOption[] = devices
        .filter((d) => d.kind === "audioinput")
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Microfone ${index + 1}`,
        }));

      setVideoDevices(vDevs);
      setAudioDevices(aDevs);

      // Recupera preferências locais salvas
      const savedCam = localStorage.getItem("sc_preferred_camera");
      const savedMic = localStorage.getItem("sc_preferred_mic");
      const savedRes = localStorage.getItem("sc_preferred_res") as VideoResolution;

      if (savedCam && vDevs.some((d) => d.deviceId === savedCam)) {
        setSelectedVideoDeviceId(savedCam);
      } else if (vDevs.length > 0) {
        setSelectedVideoDeviceId(vDevs[0].deviceId);
      }

      if (savedMic && aDevs.some((d) => d.deviceId === savedMic)) {
        setSelectedAudioDeviceId(savedMic);
      } else if (aDevs.length > 0) {
        setSelectedAudioDeviceId(aDevs[0].deviceId);
      }

      if (savedRes && ["1080p", "720p", "480p"].includes(savedRes)) {
        setSelectedResolution(savedRes);
      }
    } catch (err) {
      console.warn("Erro ao enumerar dispositivos:", err);
    }
  };

  useEffect(() => {
    refreshDevices();
  }, []);

  // 3. Captura de Compartilhamento de Tela (getDisplayMedia)
  const handleSelectScreen = async () => {
    try {
      // Se já houver uma tela ativa, interrompe antes de pegar outra
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "monitor",
          frameRate: { ideal: 30, max: 60 },
        },
        audio: true, // Captura áudio do sistema se disponível
      });

      // Detecção de encerramento nativo do navegador
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          setScreenStream(null);
          setStatusMessage("Compartilhamento de tela finalizado pelo navegador.");
          // Se estiver ao vivo, despublica o track no LiveKit
          if (livekitRoomRef.current) {
            const publication = livekitRoomRef.current.localParticipant.getTrackPublication(
              Track.Source.ScreenShare
            );
            if (publication && publication.track) {
              livekitRoomRef.current.localParticipant.unpublishTrack(publication.track);
            }
          }
        };
      }

      setScreenStream(stream);
      setStatusMessage("Tela selecionada com sucesso!");

      // Se já estiver ao vivo, publica imediatamente no LiveKit
      if (isLive && livekitRoomRef.current && videoTrack) {
        await livekitRoomRef.current.localParticipant.publishTrack(videoTrack, {
          name: "screen-video",
          source: Track.Source.ScreenShare,
        });

        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack) {
          await livekitRoomRef.current.localParticipant.publishTrack(audioTrack, {
            name: "screen-audio",
            source: Track.Source.ScreenShareAudio,
          });
        }
      }
    } catch (err: any) {
      if (err.name !== "NotAllowedError") {
        console.error("Erro ao selecionar tela:", err);
        setStatusMessage("Não foi possível acessar o compartilhamento de tela.");
      }
    }
  };

  // 4. Captura de Webcam e Microfone (getUserMedia)
  const handleToggleCamera = async () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
      if (isLive && livekitRoomRef.current) {
        const pub = livekitRoomRef.current.localParticipant.getTrackPublication(
          Track.Source.Camera
        );
        if (pub && pub.track) {
          livekitRoomRef.current.localParticipant.unpublishTrack(pub.track);
        }
      }
      return;
    }

    try {
      const preset = VIDEO_PRESETS[selectedResolution];
      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: selectedVideoDeviceId ? { exact: selectedVideoDeviceId } : undefined,
          width: { ideal: preset.width },
          height: { ideal: preset.height },
          frameRate: { ideal: preset.frameRate },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setCameraStream(stream);
      refreshDevices();

      // Se estiver ao vivo, publica no LiveKit
      if (isLive && livekitRoomRef.current) {
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          await livekitRoomRef.current.localParticipant.publishTrack(videoTrack, {
            name: "camera-video",
            source: Track.Source.Camera,
          });
        }
      }
    } catch (err: any) {
      console.error("Erro ao ativar webcam:", err);
      setStatusMessage("Permissão da webcam negada ou dispositivo em uso por outro aplicativo.");
    }
  };

  const handleToggleMicrophone = async () => {
    if (audioStream) {
      audioStream.getTracks().forEach((t) => t.stop());
      setAudioStream(null);
      if (isLive && livekitRoomRef.current) {
        const pub = livekitRoomRef.current.localParticipant.getTrackPublication(
          Track.Source.Microphone
        );
        if (pub && pub.track) {
          livekitRoomRef.current.localParticipant.unpublishTrack(pub.track);
        }
      }
      return;
    }

    try {
      const constraints: MediaStreamConstraints = {
        audio: {
          deviceId: selectedAudioDeviceId ? { exact: selectedAudioDeviceId } : undefined,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setAudioStream(stream);
      setIsMicMuted(false);
      refreshDevices();

      // Se estiver ao vivo, publica no LiveKit
      if (isLive && livekitRoomRef.current) {
        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack) {
          await livekitRoomRef.current.localParticipant.publishTrack(audioTrack, {
            name: "mic-audio",
            source: Track.Source.Microphone,
          });
        }
      }
    } catch (err: any) {
      console.error("Erro ao ativar microfone:", err);
      setStatusMessage("Permissão do microfone negada ou microfone ocupado.");
    }
  };

  const handleMuteMicrophoneToggle = () => {
    if (!audioStream) return;
    const newMuted = !isMicMuted;
    audioStream.getAudioTracks().forEach((t) => {
      t.enabled = !newMuted;
    });
    setIsMicMuted(newMuted);
  };

  // Troca de Layout com sincronização em tempo real para os espectadores
  const handleSelectLayout = async (newLayout: BroadcastLayout) => {
    setLayout(newLayout);

    if (isLive) {
      try {
        await fetch("/api/studio/broadcast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update_layout",
            layout: newLayout,
          }),
        });
      } catch (err) {
        console.warn("Falha ao sincronizar layout no backend:", err);
      }
    }
  };

  // 5. Iniciar Transmissão Real
  const handleStartBroadcast = async () => {
    setIsStarting(true);
    setStatusMessage(null);

    try {
      // 1. Obter token LiveKit assinado como publisher para o admin
      const tokenRes = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "publisher",
          roomName: DEFAULT_ROOM_NAME,
        }),
      });

      if (!tokenRes.ok) {
        const errData = await tokenRes.json();
        throw new Error(errData.error || "Erro ao obter token de transmissão.");
      }

      const tokenData = await tokenRes.json();

      // 2. Conectar à sala LiveKit (se não for demo local)
      if (!tokenData.isDemoMode && tokenData.livekitUrl) {
        const room = new Room({
          adaptiveStream: true,
          dynacast: true,
        });

        room.on(RoomEvent.ConnectionStateChanged, (state) => {
          if (state === ConnectionState.Connected) {
            setConnectionQuality("excellent");
          } else if (state === ConnectionState.Reconnecting) {
            setConnectionQuality("poor");
          } else if (state === ConnectionState.Disconnected) {
            setConnectionQuality("disconnected");
          }
        });

        await room.connect(tokenData.livekitUrl, tokenData.token);
        livekitRoomRef.current = room;

        // Publicar tracks disponíveis (Tela, Câmera, Microfone) com encoding otimizado
        if (screenStream) {
          const screenVideoTrack = screenStream.getVideoTracks()[0];
          if (screenVideoTrack) {
            await room.localParticipant.publishTrack(screenVideoTrack, {
              name: "screen-video",
              source: Track.Source.ScreenShare,
              simulcast: false,
              videoEncoding: {
                maxBitrate: 2_500_000,
                maxFramerate: 30,
              },
            });
          }
          const screenAudioTrack = screenStream.getAudioTracks()[0];
          if (screenAudioTrack) {
            await room.localParticipant.publishTrack(screenAudioTrack, {
              name: "screen-audio",
              source: Track.Source.ScreenShareAudio,
              dtx: true,
            });
          }
        }

        if (cameraStream) {
          const cameraTrack = cameraStream.getVideoTracks()[0];
          if (cameraTrack) {
            await room.localParticipant.publishTrack(cameraTrack, {
              name: "camera-video",
              source: Track.Source.Camera,
              simulcast: true,
              videoEncoding: {
                maxBitrate: 1_200_000,
                maxFramerate: 30,
              },
            });
          }
        }

        if (audioStream) {
          const audioTrack = audioStream.getAudioTracks()[0];
          if (audioTrack) {
            await room.localParticipant.publishTrack(audioTrack, {
              name: "mic-audio",
              source: Track.Source.Microphone,
              dtx: true,
            });
          }
        }
      } else {
        setConnectionQuality("excellent");
      }

      // 3. Atualizar o status da transmissão
      const broadcastRes = await fetch("/api/studio/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          title,
          description,
          layout,
        }),
      });

      const broadcastData = await broadcastRes.json().catch(() => ({}));
      const started = broadcastData?.broadcast?.started_at || new Date().toISOString();
      setStartedAt(started);
      setIsLive(true);
      setIsConfirmationOpen(false);
      setStatusMessage(
        tokenData.isDemoMode
          ? "Transmissão AO VIVO iniciada! (Modo de demonstração local ativo)"
          : "Transmissão iniciada com sucesso via LiveKit WebRTC! Você está AO VIVO."
      );
    } catch (err: any) {
      console.error("Erro ao iniciar transmissão:", err);
      setStatusMessage(err.message || "Falha ao iniciar transmissão ao vivo.");
    } finally {
      setIsStarting(false);
    }
  };

  // 6. Encerrar Transmissão com Segurança Total
  const handleEndBroadcast = async () => {
    if (!confirm("Tem certeza de que deseja encerrar a transmissão ao vivo?")) return;

    setIsEnding(true);

    try {
      // 1. Atualizar banco Supabase para status 'ended'
      await fetch("/api/studio/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "end" }),
      });

      // 2. Desconectar LiveKit Room
      if (livekitRoomRef.current) {
        livekitRoomRef.current.disconnect();
        livekitRoomRef.current = null;
      }

      // 3. Liberar e parar todas as faixas de mídia (desliga luz de webcam e captura)
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
        setScreenStream(null);
      }
      if (cameraStream) {
        cameraStream.getTracks().forEach((t) => t.stop());
        setCameraStream(null);
      }
      if (audioStream) {
        audioStream.getTracks().forEach((t) => t.stop());
        setAudioStream(null);
      }

      setIsLive(false);
      setStartedAt(null);
      setStatusMessage("Transmissão encerrada e todas as faixas de mídia foram desligadas.");
    } catch (err: any) {
      console.error("Erro ao encerrar transmissão:", err);
      setStatusMessage("Erro ao encerrar a transmissão no servidor.");
    } finally {
      setIsEnding(false);
    }
  };

  // Logout do administrador
  const handleLogout = async () => {
    if (isLive) {
      if (!confirm("A live ainda está ativa. Deseja encerrar a live e sair?")) return;
      await handleEndBroadcast();
    }
    localStorage.removeItem("sc_dev_admin_session");
    await supabase.auth.signOut();
    router.replace("/studio/login");
  };

  // Salvamento de preferências locais
  const handleSelectVideoDevice = (id: string) => {
    setSelectedVideoDeviceId(id);
    localStorage.setItem("sc_preferred_camera", id);
    if (cameraStream) handleToggleCamera();
  };

  const handleSelectAudioDevice = (id: string) => {
    setSelectedAudioDeviceId(id);
    localStorage.setItem("sc_preferred_mic", id);
    if (audioStream) handleToggleMicrophone();
  };

  const handleSelectResolution = (res: VideoResolution) => {
    setSelectedResolution(res);
    localStorage.setItem("sc_preferred_res", res);
    if (cameraStream) handleToggleCamera();
  };

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-white">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500 mb-2" />
        <span className="ml-3 text-sm">Carregando painel do estúdio...</span>
      </div>
    );
  }

  const hasScreen = Boolean(screenStream && screenStream.getVideoTracks().length > 0);
  const hasCamera = Boolean(cameraStream && cameraStream.getVideoTracks().length > 0);
  const hasAudio = Boolean(audioStream && audioStream.getAudioTracks().length > 0);

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col">
      {/* Header do Estúdio */}
      <StudioHeader
        isLive={isLive}
        startedAt={startedAt}
        viewerCount={viewerCount}
        onLogout={handleLogout}
      />

      {/* Mensagens de Feedback */}
      {statusMessage && (
        <div className="bg-primary-950/80 border-b border-primary-800/40 px-6 py-2 flex items-center justify-between text-xs text-primary-200">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-primary-400" />
            <span>{statusMessage}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-slate-400 hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      {/* Conteúdo Principal do Estúdio */}
      <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-[1700px] w-full mx-auto">
        {/* Coluna Esquerda: Preview e Controles Principais (8 colunas no XL) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Preview da Transmissão */}
          <StudioPreview
            screenStream={screenStream}
            cameraStream={cameraStream}
            layout={layout}
            isLive={isLive}
            onSelectScreen={handleSelectScreen}
          />

          {/* Botões de Ação de Mídia Rápida */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Botão de Destaque: Compartilhar Tela ou Janela */}
            <Button
              variant={hasScreen ? "secondary" : "primary"}
              size="md"
              onClick={handleSelectScreen}
              className={cn(
                "w-full py-3.5 font-bold shadow-lg transition-all",
                !hasScreen
                  ? "bg-gradient-to-r from-blue-600 via-primary-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-primary-900/40 ring-2 ring-primary-400/50"
                  : "bg-surface-elevated text-slate-200"
              )}
            >
              <Monitor className="w-5 h-5 text-white" />
              <span>{hasScreen ? "🔄 Trocar Janela/Tela" : "➕ Adicionar Janela / Tela"}</span>
            </Button>

            {/* Botão Câmera */}
            <Button
              variant={hasCamera ? "secondary" : "outline"}
              size="md"
              onClick={handleToggleCamera}
              className="w-full py-3.5"
            >
              <Camera className="w-5 h-5 text-accent-violet" />
              <span>{hasCamera ? "Desativar webcam" : "Ativar webcam"}</span>
            </Button>

            {/* Botão Microfone */}
            <Button
              variant={hasAudio ? "secondary" : "outline"}
              size="md"
              onClick={handleToggleMicrophone}
              className="w-full py-3.5"
            >
              <Mic className="w-5 h-5 text-green-400" />
              <span>{hasAudio ? "Desativar microfone" : "Ativar microfone"}</span>
            </Button>
          </div>

          {/* VU Meter e Status de Áudio */}
          <Card className="p-4 bg-surface-elevated/70">
            <AudioLevelMeter
              mediaStream={audioStream}
              isMuted={isMicMuted}
              onToggleMute={handleMuteMicrophoneToggle}
            />
          </Card>

          {/* Seletor de Layouts */}
          <Card className="p-4 bg-surface/90">
            <LayoutSelector currentLayout={layout} onSelectLayout={handleSelectLayout} />
          </Card>
        </div>

        {/* Coluna Direita: Informações, Checklist e Iniciar/Encerrar (4 colunas no XL) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Cartão de Ação Principal (Iniciar / Encerrar Live) */}
          <Card elevated className="p-6 border-primary-500/30 bg-surface-elevated">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Controle de Transmissão
              </h3>
              <ConnectionQuality quality={connectionQuality} />
            </div>

            {!isLive ? (
              <div className="space-y-4">
                <Button
                  variant="live"
                  size="lg"
                  className="w-full py-4 text-base tracking-wide"
                  onClick={() => setIsConfirmationOpen(true)}
                  disabled={!title.trim() || !hasScreen}
                >
                  <Radio className="w-5 h-5 mr-1" />
                  <span>Iniciar Transmissão</span>
                </Button>
                {!hasScreen && (
                  <p className="text-[11px] text-amber-400 text-center font-medium">
                    ⚠️ Selecione uma tela ou janela antes de iniciar a transmissão.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-center">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider animate-pulse">
                    ● Transmissão pública ativa
                  </span>
                </div>
                <Button
                  variant="danger"
                  size="lg"
                  className="w-full py-4 text-base"
                  onClick={handleEndBroadcast}
                  isLoading={isEnding}
                >
                  <PowerOff className="w-5 h-5 mr-1" />
                  <span>Encerrar Transmissão</span>
                </Button>
              </div>
            )}
          </Card>

          {/* Informações da Transmissão */}
          <Card className="p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Dados da Transmissão
            </h4>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">
                Título da Live
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Transmissão Ao Vivo — San Charles"
                className="w-full rounded-xl border border-surface-border bg-surface px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-primary-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">
                Descrição
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Breve descrição da transmissão para os visitantes..."
                className="w-full rounded-xl border border-surface-border bg-surface px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-primary-500 focus:outline-none resize-none"
              />
            </div>
          </Card>

          {/* Checklist de Prontidão */}
          <BroadcastChecklist
            hasScreen={hasScreen}
            hasCamera={hasCamera}
            hasAudio={hasAudio}
            hasTitle={Boolean(title.trim())}
            isOnline={typeof navigator !== "undefined" ? navigator.onLine : true}
          />

          {/* Seletores de Dispositivos e Resolução */}
          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Settings2 className="w-4 h-4 text-primary-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Dispositivos de Entrada
              </h4>
            </div>

            <DeviceSelector
              videoDevices={videoDevices}
              audioDevices={audioDevices}
              selectedVideoDeviceId={selectedVideoDeviceId}
              selectedAudioDeviceId={selectedAudioDeviceId}
              selectedResolution={selectedResolution}
              onSelectVideoDevice={handleSelectVideoDevice}
              onSelectAudioDevice={handleSelectAudioDevice}
              onSelectResolution={handleSelectResolution}
            />
          </Card>
        </div>
      </main>

      {/* Modal de Confirmação de Privacidade antes de Iniciar */}
      <BroadcastConfirmation
        isOpen={isConfirmationOpen}
        onClose={() => setIsConfirmationOpen(false)}
        onConfirm={handleStartBroadcast}
        isStarting={isStarting}
      />
    </div>
  );
}
