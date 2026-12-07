"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isTextPayload } from "../lib/api";
import { WS_BACKEND_URL } from "../lib/config";
import type { ChatEntry, RoomRecord, WsConnectionStatus } from "../lib/types";

interface UseRoomSocketOptions {
  enabled: boolean;
  token: string | null;
  activeRoom: RoomRecord | null;
  onChatReceived: (entry: ChatEntry) => void;
  onNotice: (message: string) => void;
}

export function useRoomSocket({
  enabled,
  token,
  activeRoom,
  onChatReceived,
  onNotice,
}: UseRoomSocketOptions) {
  const [status, setStatus] = useState<WsConnectionStatus>("disconnected");
  const [reconnectNonce, setReconnectNonce] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const activeRoomRef = useRef<RoomRecord | null>(activeRoom);
  const callbacksRef = useRef({
    onChatReceived,
    onNotice,
  });

  useEffect(() => {
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  useEffect(() => {
    callbacksRef.current = {
      onChatReceived,
      onNotice,
    };
  }, [onChatReceived, onNotice]);

  useEffect(() => {
    if (!enabled || !token) {
      return;
    }

    let disposed = false;
    const socket = new WebSocket(
      `${WS_BACKEND_URL}?token=${encodeURIComponent(token)}`
    );
    wsRef.current = socket;

    const connectingTimer = window.setTimeout(() => {
      if (!disposed && socket.readyState === WebSocket.CONNECTING) {
        setStatus("connecting");
      }
    }, 0);

    socket.onopen = () => {
      if (disposed) {
        return;
      }
      setStatus("connected");
      const currentRoom = activeRoomRef.current;
      if (currentRoom) {
        socket.send(
          JSON.stringify({
            type: "JOIN_ROOM",
            sendingRoomId: currentRoom.roomId || undefined,
            slug: currentRoom.slug || undefined,
          })
        );
      }
    };

    socket.onmessage = (event) => {
      if (disposed) {
        return;
      }
      const raw = typeof event.data === "string" ? event.data : "";
      if (!raw) {
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        callbacksRef.current.onNotice(raw);
        return;
      }

      if (!parsed || typeof parsed !== "object") {
        return;
      }

      const packet = parsed as {
        type?: string;
        message?: unknown;
        sendingRoomId?: string;
      };

      if (packet.type !== "chat") {
        return;
      }

      const current = activeRoomRef.current;
      if (!current) {
        return;
      }
      if (
        current.roomId &&
        packet.sendingRoomId &&
        packet.sendingRoomId !== current.roomId
      ) {
        return;
      }

      if (isTextPayload(packet.message)) {
        callbacksRef.current.onChatReceived({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          text: packet.message.text,
          senderEmail: packet.message.senderEmail,
        });
      } else if (typeof packet.message === "string") {
        callbacksRef.current.onChatReceived({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          text: packet.message,
        });
      }
    };

    socket.onerror = () => {
      if (!disposed) {
        setStatus("error");
      }
    };

    socket.onclose = () => {
      if (!disposed) {
        setStatus("disconnected");
      }
      if (wsRef.current === socket) {
        wsRef.current = null;
      }
    };

    return () => {
      disposed = true;
      window.clearTimeout(connectingTimer);
      socket.close();
      if (wsRef.current === socket) {
        wsRef.current = null;
      }
    };
  }, [enabled, token, reconnectNonce]);

  const sendPayload = useCallback((payload: Record<string, unknown>) => {
    const socket = wsRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  const reconnect = useCallback(() => {
    setReconnectNonce((n) => n + 1);
  }, []);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
  }, []);

  return { status, sendPayload, reconnect, disconnect };
}
