import { NextRequest, NextResponse } from "next/server";
import { RoomServiceClient } from "livekit-server-sdk";
import { DEFAULT_ROOM_NAME } from "@/lib/livekit";
import { BroadcastLayout, BroadcastState } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const roomName = searchParams.get("roomName") || DEFAULT_ROOM_NAME;

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.LIVEKIT_URL;

  // Estado padrão
  let state: BroadcastState = {
    id: "san-charles-live",
    room_name: roomName,
    title: "San Charles — Transmissão Ao Vivo",
    description: "Acompanhe ao vivo a transmissão de tela e webcam.",
    status: "offline",
    layout: "screen-focus",
    viewer_count: 0,
    started_at: null,
    ended_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (!apiKey || !apiSecret || !livekitUrl) {
    return NextResponse.json(state);
  }

  try {
    const httpUrl = livekitUrl.replace(/^wss:\/\//, "https://").replace(/^ws:\/\//, "http://");
    const roomService = new RoomServiceClient(httpUrl, apiKey, apiSecret);

    const rooms = await roomService.listRooms([roomName]);

    if (rooms && rooms.length > 0) {
      const activeRoom = rooms[0];
      const participants = await roomService.listParticipants(roomName);

      // Verifica se o apresentador (publisher) está conectado
      const hasPublisher = participants.some(
        (p) =>
          p.identity.startsWith("admin") ||
          (p.permission && p.permission.canPublish) ||
          (p.tracks && p.tracks.length > 0)
      );

      // Conta quantidade de espectadores
      const viewerCount = participants.filter(
        (p) => !p.identity.startsWith("admin") && !(p.permission && p.permission.canPublish)
      ).length;

      // Recupera metadados salvos na sala (layout, título)
      let roomMeta: any = {};
      try {
        if (activeRoom.metadata) {
          roomMeta = JSON.parse(activeRoom.metadata);
        }
      } catch {}

      if (hasPublisher || activeRoom.numParticipants > 0) {
        state = {
          ...state,
          status: "live",
          title: roomMeta.title || activeRoom.name || state.title,
          description: roomMeta.description || state.description,
          layout: (roomMeta.layout as BroadcastLayout) || "screen-focus",
          viewer_count: viewerCount,
          started_at: roomMeta.startedAt || new Date(Number(activeRoom.creationTime) * 1000).toISOString(),
        };
      }
    }
  } catch (err) {
    console.warn("Aviso ao consultar LiveKit Room Service:", err);
  }

  return NextResponse.json(state);
}
