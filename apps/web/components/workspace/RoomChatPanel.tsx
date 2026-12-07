"use client";

import React, { useEffect, useRef, useState } from "react";
import type {
  AuthUser,
  ChatEntry,
  RoomRecord,
  WsConnectionStatus,
} from "../../lib/types";

interface RoomChatPanelProps {
  activeRoom: RoomRecord | null;
  user: AuthUser | null;
  chats: ChatEntry[];
  loadingHistory: boolean;
  wsStatus: WsConnectionStatus;
  onSendMessage: (text: string) => boolean;
}

export function RoomChatPanel({
  activeRoom,
  user,
  chats,
  loadingHistory,
  wsStatus,
  onSendMessage,
}: RoomChatPanelProps) {
  const [chatInput, setChatInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) {
      return;
    }
    const sent = onSendMessage(trimmed);
    if (sent) {
      setChatInput("");
    }
  };

  if (!activeRoom) {
    return (
      <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6">
        <div className="max-w-sm rounded-xl border border-zinc-200 bg-white px-6 py-5 text-center shadow-xs">
          <p className="text-sm font-medium text-zinc-900">
            No active room selected
          </p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            Create a room or join an existing room using its ID or slug from the
            sidebar to start chatting.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-zinc-50">
      {/* Room Subheader */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-6">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-900">
            # {activeRoom.slug}
          </span>
          {activeRoom.roomId && (
            <span className="hidden font-mono text-[11px] text-zinc-400 md:inline">
              {activeRoom.roomId}
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
          {chats.length} {chats.length === 1 ? "message" : "messages"}
        </span>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          {loadingHistory ? (
            <p className="text-center text-xs text-zinc-500">
              Loading room history...
            </p>
          ) : chats.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-200 bg-white px-5 py-8 text-center">
              <p className="text-xs font-medium text-zinc-700">
                No messages yet in this room
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Send the first message below to start the conversation.
              </p>
            </div>
          ) : (
            chats.map((entry) => {
              const isOwn =
                (entry.userId && entry.userId === user?.userId) ||
                (entry.senderEmail && entry.senderEmail === user?.email);

              return (
                <div
                  key={entry.id}
                  className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-lg rounded-xl border px-3.5 py-2.5 text-sm ${
                      isOwn
                        ? "border-zinc-300 bg-zinc-900 text-zinc-50"
                        : "border-zinc-200 bg-white text-zinc-900"
                    }`}
                  >
                    <div
                      className={`mb-1 text-[10px] font-medium ${
                        isOwn ? "text-zinc-400" : "text-zinc-500"
                      }`}
                    >
                      {isOwn
                        ? "You"
                        : entry.senderEmail ??
                          (entry.userId
                            ? `User ${entry.userId.slice(0, 6)}`
                            : "Participant")}
                    </div>
                    <p className="leading-relaxed break-words">{entry.text}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-zinc-200 bg-white px-4 py-3 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-3xl items-center gap-2"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={wsStatus !== "connected"}
            placeholder={
              wsStatus === "connected"
                ? `Message #${activeRoom.slug}...`
                : "Waiting for WebSocket connection..."
            }
            className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-50"
          />
          <button
            type="submit"
            disabled={
              wsStatus !== "connected" || chatInput.trim().length === 0
            }
            className="h-10 shrink-0 rounded-lg bg-zinc-900 px-5 text-sm font-medium text-zinc-50 transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
