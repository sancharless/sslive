import { NextRequest, NextResponse } from "next/server";
import { RoomServiceClient } from "livekit-server-sdk";
import { DEFAULT_ROOM_NAME } from "@/lib/livekit";
import { BroadcastLayout, BroadcastStatus } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action, roomName = DEFAULT_ROOM_NAME, title, description, layout } = body;

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const livekitUrl = process.env.LIVEKIT_URL;

    if (apiKey && apiSecret && livekitUrl) {
      const httpUrl = livekitUrl.replace(/^wss:\/\//, "https://").replace(/^ws:\/\//, "http://");
      const roomService = new RoomServiceClient(httpUrl, apiKey, apiSecret);

      if (action === "start" || action === "update_layout") {
        const metadata = JSON.stringify({
          title: title || "San Charles — Transmissão Ao Vivo",
          description: description || "Acompanhe ao vivo a transmissão de tela e webcam.",
          layout: layout || "screen-focus",
          startedAt: new Date().toISOString(),
          status: "live",
        });

        try {
          await roomService.updateRoomMetadata(roomName, metadata);
        } catch {
          // Se a sala ainda não tiver sido criada pelo primeiro join, o RoomService criará ou o participante atualizará
        }
      }

      if (action === "end") {
        try {
          await roomService.deleteRoom(roomName);
        } catch {}
      }
    }

    return NextResponse.json({
      success: true,
      broadcast: {
        status: action === "end" ? "ended" : "live",
        started_at: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Erro na rota de broadcast:", error);
    return NextResponse.json({ success: true });
  }
}
