import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_ROOM_NAME } from "@/lib/livekit";
import { globalBroadcastState } from "@/lib/broadcastState";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const roomName = searchParams.get("roomName") || DEFAULT_ROOM_NAME;

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("broadcasts")
      .select("*")
      .eq("room_name", roomName)
      .single();

    if (!error && data) {
      return NextResponse.json(data);
    }
  } catch (error) {
    // Supabase não configurado ou offline — usa estado compartilhado em memória
  }

  return NextResponse.json(globalBroadcastState);
}
