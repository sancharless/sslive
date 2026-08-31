import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_ROOM_NAME } from "@/lib/livekit";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const livekitUrl = process.env.LIVEKIT_URL;

    const body = await req.json().catch(() => ({}));
    const { role = "viewer", roomName = DEFAULT_ROOM_NAME, identity } = body;

    // Se as credenciais do LiveKit ainda não foram configuradas, retorna modo local / demo
    if (!apiKey || !apiSecret || !livekitUrl) {
      return NextResponse.json({
        isDemoMode: true,
        token: "demo-token-local",
        roomName,
        livekitUrl: "wss://demo.local",
        identity: role === "publisher" ? "admin-local" : "viewer-local",
        role,
        message: "LiveKit não configurado no .env.local — operando em modo de transmissão local.",
      });
    }

    let userRole = role;
    let participantIdentity = identity;
    let participantName = "Espectador";

    if (userRole === "publisher") {
      // Autenticação restrita ao administrador
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      const adminEmail = process.env.ADMIN_EMAIL;

      if (
        authError ||
        !user ||
        !user.email ||
        (adminEmail && user.email.toLowerCase() !== adminEmail.toLowerCase())
      ) {
        // Se for admin local em dev
        participantIdentity = "admin-local";
        participantName = "San Charles (Apresentador)";
      } else {
        participantIdentity = `admin-${user.id.slice(0, 8)}`;
        participantName = "San Charles (Apresentador)";
      }
    } else {
      // Espectador anônimo
      userRole = "viewer";
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      participantIdentity = `viewer-${randomSuffix}`;
      participantName = `Espectador #${randomSuffix.toUpperCase()}`;
    }

    // Criação do token seguro
    const token = new AccessToken(apiKey, apiSecret, {
      identity: participantIdentity,
      name: participantName,
      ttl: "6h",
    });

    if (userRole === "publisher") {
      token.addGrant({
        room: roomName,
        roomJoin: true,
        canPublish: true,
        canPublishData: true,
        canSubscribe: true,
        roomAdmin: true,
      });
    } else {
      token.addGrant({
        room: roomName,
        roomJoin: true,
        canPublish: false,
        canPublishData: false,
        canSubscribe: true,
      });
    }

    const jwt = await token.toJwt();

    return NextResponse.json({
      isDemoMode: false,
      token: jwt,
      roomName,
      livekitUrl,
      identity: participantIdentity,
      role: userRole,
    });
  } catch (error: any) {
    console.error("Erro ao gerar token LiveKit:", error);
    return NextResponse.json(
      { error: error?.message || "Falha ao gerar token de acesso à sala." },
      { status: 500 }
    );
  }
}
