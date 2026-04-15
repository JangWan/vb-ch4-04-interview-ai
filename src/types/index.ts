export interface ChatMessage {
  role: "user" | "ai";
  text: string;
  timestamp: string; // "2024-04-15T12:00:00Z" ISO 형식
}

export interface DeviceCheck {
  mic: boolean;
  speaker: boolean;
  camera: boolean;
  env: boolean;
}

export interface InterviewResult {
  id: number;
  userId: number;
  deviceCheck: DeviceCheck;
  transcript: ChatMessage[];
  startTime?: Date | null;
  endTime?: Date | null;
  evaluation?: string | null;
  score?: number | null;
  createdAt: Date;
}
