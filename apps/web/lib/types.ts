export interface RoomRecord {
  roomId: string;
  slug: string;
  createdBy?: string;
  joinedAt?: string;
}

export interface ChatEntry {
  id: string | number;
  text: string;
  userId?: string;
  senderEmail?: string;
}

export interface AuthUser {
  userId: string;
  email: string;
  exp?: number;
}

export type WsConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

export interface BackendChatRow {
  id: number;
  message: string;
  userId: string;
  roomId: string;
}
