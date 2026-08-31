import { BroadcastState } from "./types";
import { DEFAULT_ROOM_NAME } from "./livekit";

export let globalBroadcastState: BroadcastState = {
  id: "san-charles-live-session",
  room_name: DEFAULT_ROOM_NAME,
  title: "San Charles — Transmissão Ao Vivo",
  description: "Transmissão ao vivo de tela e webcam em alta definição com WebRTC.",
  status: "offline",
  layout: "screen-focus",
  viewer_count: 0,
  started_at: null,
  ended_at: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export function setGlobalBroadcastState(partial: Partial<BroadcastState>) {
  globalBroadcastState = {
    ...globalBroadcastState,
    ...partial,
    updated_at: new Date().toISOString(),
  };
  return globalBroadcastState;
}
