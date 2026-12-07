"use client";

import { useState } from "react";
import { BrandMark } from "../BrandMark";
import type { RoomRecord, WsConnectionStatus } from "../../lib/types";

interface WorkspaceHeaderProps {
  sidebarOpen: boolean;
  activeRoom: RoomRecord | null;
  wsStatus: WsConnectionStatus;
  loadingHistory: boolean;
  onToggleSidebar: () => void;
  onReconnectWs: () => void;
  onSyncHistory: () => void;
  onLeaveRoom: () => void;
  onCopyError: (msg: string) => void;
}

export function WorkspaceHeader({
  sidebarOpen,
  activeRoom,
  wsStatus,
  loadingHistory,
  onToggleSidebar,
  onReconnectWs,
  onSyncHistory,
  onLeaveRoom,
  onCopyError,
}: WorkspaceHeaderProps) {
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyRoomId = async () => {
    if (!activeRoom) {
      return;
    }
    const copyValue = activeRoom.roomId || activeRoom.slug;
    try {
      await navigator.clipboard.writeText(copyValue);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      onCopyError("Unable to copy to clipboard.");
    }
  };

  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
            <rect
              x="2"
              y="2.5"
              width="12"
              height="11"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <line
              x1="6"
              y1="2.5"
              x2="6"
              y2="13.5"
              stroke="currentColor"
              strokeWidth="1.3"
            />
          </svg>
        </button>

        <BrandMark href="/" />

        {activeRoom && (
          <>
            <span className="text-zinc-300">/</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-zinc-900">
                {activeRoom.slug}
              </span>
              <button
                type="button"
                onClick={handleCopyRoomId}
                className="hidden items-center gap-1 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600 transition-colors hover:bg-zinc-100 sm:inline-flex"
                title="Copy room identifier"
              >
                <span>
                  {activeRoom.roomId
                    ? `${activeRoom.roomId.slice(0, 8)}…`
                    : activeRoom.slug}
                </span>
                <span className="text-zinc-400">
                  {copiedId ? "Copied" : "Copy"}
                </span>
              </button>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              wsStatus === "connected"
                ? "bg-zinc-900"
                : wsStatus === "connecting"
                  ? "bg-zinc-400"
                  : "border border-zinc-400 bg-transparent"
            }`}
          />
          <span className="capitalize">{wsStatus}</span>
          {wsStatus !== "connected" && wsStatus !== "connecting" && (
            <button
              type="button"
              onClick={onReconnectWs}
              className="ml-1 font-medium text-zinc-900 underline underline-offset-2"
            >
              Retry
            </button>
          )}
        </div>

        {activeRoom && (
          <>
            {activeRoom.roomId && (
              <button
                type="button"
                onClick={onSyncHistory}
                disabled={loadingHistory}
                className="hidden h-8 items-center rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 sm:inline-flex"
              >
                {loadingHistory ? "Syncing..." : "Sync"}
              </button>
            )}

            <button
              type="button"
              onClick={onLeaveRoom}
              className="inline-flex h-8 items-center rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100"
            >
              Leave
            </button>
          </>
        )}
      </div>
    </header>
  );
}
