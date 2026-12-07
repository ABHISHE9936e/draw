import type { AuthUser, RoomRecord } from "./types";

const TOKEN_STORAGE_KEY = "draftboard_auth_token";
const ROOMS_STORAGE_KEY = "draftboard_saved_rooms";
const ACTIVE_ROOM_SESSION_KEY = "draftboard_active_room";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function decodeTokenUser(token: string | null): AuthUser | null {
  if (!token) {
    return null;
  }
  try {
    const parts = token.split(".");
    if (parts.length < 2 || !parts[1]) {
      return null;
    }
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const json = window.atob(padded);
    const payload = JSON.parse(json) as Partial<AuthUser>;
    if (!payload.email || !payload.userId) {
      return null;
    }
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function getSavedRooms(): RoomRecord[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(ROOMS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RoomRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveRoomRecord(room: RoomRecord): RoomRecord[] {
  if (typeof window === "undefined") {
    return [];
  }
  const existing = getSavedRooms();
  const filtered = existing.filter((item) => {
    const sameRoomId = Boolean(room.roomId && item.roomId === room.roomId);
    const sameSlug = Boolean(room.slug && item.slug === room.slug);
    return !sameRoomId && !sameSlug;
  });
  const next = [room, ...filtered].slice(0, 20);
  window.localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function removeSavedRoomRecord(roomIdOrSlug: string): RoomRecord[] {
  if (typeof window === "undefined") {
    return [];
  }
  const next = getSavedRooms().filter(
    (item) => item.roomId !== roomIdOrSlug && item.slug !== roomIdOrSlug
  );
  window.localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function getActiveRoomRecord(userId: string): RoomRecord | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_ROOM_SESSION_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as {
      userId?: string;
      room?: RoomRecord;
    };
    if (parsed.userId !== userId || !parsed.room) {
      return null;
    }
    return parsed.room;
  } catch {
    return null;
  }
}

export function setActiveRoomRecord(userId: string, room: RoomRecord): void {
  if (typeof window === "undefined") {
    return;
  }
  window.sessionStorage.setItem(
    ACTIVE_ROOM_SESSION_KEY,
    JSON.stringify({ userId, room })
  );
}

export function clearActiveRoomRecord(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.sessionStorage.removeItem(ACTIVE_ROOM_SESSION_KEY);
}
