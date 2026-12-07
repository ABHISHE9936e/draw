"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RoomChatPanel } from "../../components/workspace/RoomChatPanel";
import { RoomSidebar } from "../../components/workspace/RoomSidebar";
import { WorkspaceHeader } from "../../components/workspace/WorkspaceHeader";
import { useAuth } from "../../hooks/useAuth";
import { useRoomSocket } from "../../hooks/useRoomSocket";
import {
  ApiError,
  createRoom,
  fetchRoomChats,
  lookupRoomBySlug,
} from "../../lib/api";
import {
  clearActiveRoomRecord,
  getActiveRoomRecord,
  getSavedRooms,
  removeSavedRoomRecord,
  saveRoomRecord,
  setActiveRoomRecord,
} from "../../lib/auth";
import type { ChatEntry, RoomRecord } from "../../lib/types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function WorkspacePage() {
  const { ready: authReady, token, user, signOut } = useAuth({
    redirectIfUnauthenticated: true,
  });

  const [savedRooms, setSavedRooms] = useState<RoomRecord[]>([]);
  const [activeRoom, setActiveRoom] = useState<RoomRecord | null>(null);
  const [chats, setChats] = useState<ChatEntry[]>([]);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const hasRestoredRoomRef = useRef(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setSavedRooms(getSavedRooms());
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const handleChatReceived = useCallback((entry: ChatEntry) => {
    setChats((prev) => [...prev, entry]);
  }, []);

  const {
    status: wsStatus,
    sendPayload: sendWsPayload,
    reconnect: reconnectWs,
    disconnect: disconnectWs,
  } = useRoomSocket({
    enabled: authReady,
    token,
    activeRoom,
    onChatReceived: handleChatReceived,
    onNotice: setNotice,
  });

  const loadHistoryForRoom = useCallback(
    async (roomId: string) => {
      if (!roomId) {
        return;
      }
      setLoadingHistory(true);
      try {
        const history = await fetchRoomChats(roomId, token);
        setChats(history);
      } catch (err) {
        if (err instanceof ApiError) {
          setNotice(err.message);
        } else {
          setNotice("Could not load room history from server.");
        }
      } finally {
        setLoadingHistory(false);
      }
    },
    [token]
  );

  const enterRoom = useCallback(
    async (room: RoomRecord) => {
      setNotice(null);

      let resolvedRoom = room;
      if (!resolvedRoom.roomId && resolvedRoom.slug && token) {
        try {
          resolvedRoom = await lookupRoomBySlug(resolvedRoom.slug, token);
          setSavedRooms(saveRoomRecord(resolvedRoom));
        } catch (err) {
          if (err instanceof ApiError) {
            setNotice(err.message);
          } else {
            setNotice("Could not resolve room ID from server.");
          }
        }
      }

      if (
        activeRoom &&
        (activeRoom.roomId !== resolvedRoom.roomId ||
          activeRoom.slug !== resolvedRoom.slug)
      ) {
        sendWsPayload({
          type: "LEAVE_ROOM",
          sendingRoomId: activeRoom.roomId || undefined,
          slug: activeRoom.slug || undefined,
        });
      }

      setActiveRoom(resolvedRoom);
      if (user?.userId) {
        setActiveRoomRecord(user.userId, resolvedRoom);
      }
      setChats([]);

      sendWsPayload({
        type: "JOIN_ROOM",
        sendingRoomId: resolvedRoom.roomId || undefined,
        slug: resolvedRoom.slug || undefined,
      });

      if (resolvedRoom.roomId) {
        await loadHistoryForRoom(resolvedRoom.roomId);
      }
    },
    [activeRoom, loadHistoryForRoom, sendWsPayload, token, user?.userId]
  );

  useEffect(() => {
    if (!authReady || !token || !user?.userId || hasRestoredRoomRef.current) {
      return;
    }
    const restored = getActiveRoomRecord(user.userId);
    if (!restored) {
      hasRestoredRoomRef.current = true;
      return;
    }
    const id = window.setTimeout(() => {
      if (hasRestoredRoomRef.current) {
        return;
      }
      hasRestoredRoomRef.current = true;
      void enterRoom(restored);
    }, 0);
    return () => window.clearTimeout(id);
  }, [authReady, enterRoom, token, user?.userId]);

  const handleCreateRoom = async (rawSlug: string) => {
    if (!token) {
      return false;
    }
    const slug = rawSlug.trim();
    if (!slug) {
      setNotice("Please enter a room name.");
      return false;
    }

    setNotice(null);
    setCreatingRoom(true);
    try {
      const created = await createRoom(slug, token);
      setSavedRooms(saveRoomRecord(created));
      await enterRoom(created);
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setNotice(err.message);
      } else {
        setNotice("Unable to create room. Ensure HTTP backend is running.");
      }
      return false;
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleJoinRoom = async (raw: string) => {
    if (!token) {
      return;
    }

    const matchedSaved = savedRooms.find(
      (item) =>
        (item.roomId && item.roomId === raw) || (item.slug && item.slug === raw)
    );

    if (matchedSaved && matchedSaved.roomId) {
      setSavedRooms(saveRoomRecord(matchedSaved));
      await enterRoom(matchedSaved);
      return;
    }

    if (UUID_REGEX.test(raw)) {
      const target: RoomRecord = {
        roomId: raw,
        slug: `room-${raw.slice(0, 6)}`,
        joinedAt: new Date().toISOString(),
      };
      setSavedRooms(saveRoomRecord(target));
      await enterRoom(target);
      return;
    }

    setNotice(null);
    try {
      const resolved = await lookupRoomBySlug(raw, token);
      setSavedRooms(saveRoomRecord(resolved));
      await enterRoom(resolved);
    } catch (err) {
      if (err instanceof ApiError) {
        setNotice(err.message);
      } else {
        setNotice("Unable to look up room. Ensure HTTP backend is running.");
      }
    }
  };

  const handleLeaveRoom = () => {
    if (!activeRoom) {
      return;
    }
    sendWsPayload({
      type: "LEAVE_ROOM",
      sendingRoomId: activeRoom.roomId || undefined,
      slug: activeRoom.slug || undefined,
    });
    clearActiveRoomRecord();
    setActiveRoom(null);
    setChats([]);
  };

  const handleSendMessage = (text: string) => {
    if (!activeRoom) {
      return false;
    }

    const sent = sendWsPayload({
      type: "CHAT",
      sendingRID: activeRoom.roomId || undefined,
      slug: activeRoom.slug || undefined,
      message: {
        kind: "text",
        text,
        senderEmail: user?.email,
      },
    });

    if (!sent) {
      setNotice("Cannot send message while WebSocket is disconnected.");
      return false;
    }

    setChats((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text,
        userId: user?.userId,
        senderEmail: user?.email,
      },
    ]);
    return true;
  };

  const handleSignOut = () => {
    if (activeRoom) {
      sendWsPayload({
        type: "LEAVE_ROOM",
        sendingRoomId: activeRoom.roomId || undefined,
        slug: activeRoom.slug || undefined,
      });
    }
    clearActiveRoomRecord();
    disconnectWs();
    signOut();
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-xs text-zinc-500">
        Loading workspace...
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-50 text-zinc-900">
      <WorkspaceHeader
        sidebarOpen={sidebarOpen}
        activeRoom={activeRoom}
        wsStatus={wsStatus}
        loadingHistory={loadingHistory}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onReconnectWs={reconnectWs}
        onSyncHistory={() => {
          if (activeRoom?.roomId) {
            void loadHistoryForRoom(activeRoom.roomId);
          }
        }}
        onLeaveRoom={handleLeaveRoom}
        onCopyError={setNotice}
      />

      {notice && (
        <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-zinc-100 px-4 py-1.5 text-xs text-zinc-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-medium text-zinc-500 hover:text-zinc-900"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {sidebarOpen && (
          <RoomSidebar
            user={user}
            savedRooms={savedRooms}
            activeRoom={activeRoom}
            creatingRoom={creatingRoom}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onSelectRoom={enterRoom}
            onRemoveRoom={(key) => setSavedRooms(removeSavedRoomRecord(key))}
            onSignOut={handleSignOut}
          />
        )}

        <RoomChatPanel
          activeRoom={activeRoom}
          user={user}
          chats={chats}
          loadingHistory={loadingHistory}
          wsStatus={wsStatus}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
}
