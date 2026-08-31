import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_ROOM_NAME } from "@/lib/livekit";
import { BroadcastLayout, BroadcastStatus } from "@/lib/types";
import { setGlobalBroadcastState, globalBroadcastState } from "@/lib/broadcastState";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action, roomName = DEFAULT_ROOM_NAME, title, description, layout, viewerCount } = body;

    try {
      const supabaseAdmin = createAdminClient();

      if (action === "start") {
        await supabaseAdmin
          .from("broadcasts")
          .upsert(
            {
              room_name: roomName,
              title: title || "San Charles — Transmissão Ao Vivo",
              description: description || "",
              status: "live" as BroadcastStatus,
              layout: (layout as BroadcastLayout) || "screen-focus",
              started_at: new Date().toISOString(),
              ended_at: null,
              viewer_count: 0,
            },
            { onConflict: "room_name" }
          );
      } else if (action === "update_layout") {
        await supabaseAdmin
          .from("broadcasts")
          .update({ layout: layout as BroadcastLayout })
          .eq("room_name", roomName);
      } else if (action === "end") {
        await supabaseAdmin
          .from("broadcasts")
          .update({
            status: "ended" as BroadcastStatus,
            ended_at: new Date().toISOString(),
            viewer_count: 0,
          })
          .eq("room_name", roomName);
      }
    } catch (dbErr) {
      // Ignora erro se Supabase ainda não configurado
    }

    // Atualiza estado compartilhado em memória
    if (action === "start") {
      const updated = setGlobalBroadcastState({
        title: title || globalBroadcastState.title,
        description: description || globalBroadcastState.description,
        status: "live",
        layout: (layout as BroadcastLayout) || "screen-focus",
        started_at: new Date().toISOString(),
        ended_at: null,
      });
      return NextResponse.json({ success: true, broadcast: updated });
    }

    if (action === "update_layout") {
      const updated = setGlobalBroadcastState({
        layout: (layout as BroadcastLayout) || globalBroadcastState.layout,
      });
      return NextResponse.json({ success: true, broadcast: updated });
    }

    if (action === "end") {
      const updated = setGlobalBroadcastState({
        status: "ended",
        ended_at: new Date().toISOString(),
      });
      return NextResponse.json({ success: true, broadcast: updated });
    }

    return NextResponse.json({ success: true, broadcast: globalBroadcastState });
  } catch (error: any) {
    console.error("Erro na rota de broadcast:", error);
    return NextResponse.json({
      success: true,
      broadcast: setGlobalBroadcastState({
        status: "live",
        started_at: new Date().toISOString(),
      }),
    });
  }
}
