export type BroadcastStatus = "offline" | "preparing" | "live" | "ended";

export type BroadcastLayout =
  | "screen-focus"
  | "camera-focus"
  | "screen-only"
  | "camera-only"
  | "side-by-side";

export interface BroadcastState {
  id: string;
  room_name: string;
  title: string;
  description: string;
  status: BroadcastStatus;
  layout: BroadcastLayout;
  viewer_count: number;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaDeviceInfoOption {
  deviceId: string;
  label: string;
}

export type VideoResolution = "1080p" | "720p" | "480p";

export interface DeviceSettings {
  selectedVideoDeviceId: string;
  selectedAudioDeviceId: string;
  selectedResolution: VideoResolution;
}

export interface ConnectionStats {
  quality: "excellent" | "good" | "poor" | "disconnected";
  bitrate?: number;
  packetsLost?: number;
}
