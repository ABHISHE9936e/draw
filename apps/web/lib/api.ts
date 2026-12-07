import { HTTP_BACKEND_URL } from "./config";
import type { BackendChatRow, ChatEntry, RoomRecord } from "./types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const data = (await response.json()) as {
        message?: string;
        error?:
          | string
          | { code?: string; fieldErrors?: Record<string, string[]> };
      };
      if (data.message) {
        return data.message;
      }
      if (typeof data.error === "string") {
        return data.error;
      }
      if (data.error && typeof data.error === "object") {
        if (data.error.code === "P2002") {
          return "A room with this slug already exists.";
        }
        if (data.error.fieldErrors) {
          const firstField = Object.values(data.error.fieldErrors).flat()[0];
          if (firstField) {
            return firstField;
          }
        }
      }
    }
    const text = await response.text();
    if (text) {
      return text;
    }
  } catch {
    // Fallback to HTTP status text
  }
  return `Request failed with status ${response.status}`;
}

export async function signupUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string }> {
  const response = await fetch(`${HTTP_BACKEND_URL}/user/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  return (await response.json()) as { token: string };
}

export async function signinUser(input: {
  email: string;
  password: string;
}): Promise<{ token: string }> {
  const response = await fetch(`${HTTP_BACKEND_URL}/user/signin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  return (await response.json()) as { token: string };
}

export async function createRoom(
  slug: string,
  token: string
): Promise<RoomRecord> {
  const response = await fetch(`${HTTP_BACKEND_URL}/room/create-room`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ slug }),
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as {
    room: { roomId: string; createdBy?: string; slug: string };
  };

  return {
    roomId: data.room.roomId,
    slug: data.room.slug,
    createdBy: data.room.createdBy,
    joinedAt: new Date().toISOString(),
  };
}

export async function lookupRoomBySlug(
  slug: string,
  token: string
): Promise<RoomRecord> {
  const response = await fetch(
    `${HTTP_BACKEND_URL}/room/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as {
    room: { roomId: string; slug: string };
  };

  return {
    roomId: data.room.roomId,
    slug: data.room.slug,
    joinedAt: new Date().toISOString(),
  };
}

export function isTextPayload(value: unknown): value is {
  kind: "text";
  text: string;
  senderEmail?: string;
} {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as { kind?: unknown; text?: unknown };
  return candidate.kind === "text" && typeof candidate.text === "string";
}

export function parseBackendChatRows(rows: BackendChatRow[]): ChatEntry[] {
  const chats: ChatEntry[] = [];

  for (const row of rows) {
    let decoded: unknown = row.message;
    try {
      decoded = JSON.parse(row.message);
    } catch {
      // Plain text stored directly
    }

    if (isTextPayload(decoded)) {
      chats.push({
        id: row.id,
        text: decoded.text,
        userId: row.userId,
        senderEmail: decoded.senderEmail,
      });
    } else if (typeof decoded === "string" && decoded.trim().length > 0) {
      chats.push({
        id: row.id,
        text: decoded,
        userId: row.userId,
      });
    }
  }

  return chats;
}

export async function fetchRoomChats(
  roomId: string,
  token?: string | null
): Promise<ChatEntry[]> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Matches Express route: getChatrouter.get("/chats:roomId", ...) mounted at "/chat"
  const response = await fetch(
    `${HTTP_BACKEND_URL}/chat/chats${encodeURIComponent(roomId)}`,
    {
      method: "GET",
      headers,
    }
  );

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as { messages?: BackendChatRow[] };
  return parseBackendChatRows(data.messages ?? []);
}
