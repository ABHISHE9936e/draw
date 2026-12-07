"use client";

import React, { useState } from "react";
import type { AuthUser, RoomRecord } from "../../lib/types";

interface RoomSidebarProps {
  user: AuthUser | null;
  savedRooms: RoomRecord[];
  activeRoom: RoomRecord | null;
  creatingRoom: boolean;
  onCreateRoom: (slug: string) => Promise<boolean>;
  onJoinRoom: (roomIdOrSlug: string) => Promise<void>;
  onSelectRoom: (room: RoomRecord) => Promise<void>;
  onRemoveRoom: (roomIdOrSlug: string) => void;
  onSignOut: () => void;
}

export function RoomSidebar({
  user,
  savedRooms,
  activeRoom,
  creatingRoom,
  onCreateRoom,
  onJoinRoom,
  onSelectRoom,
  onRemoveRoom,
  onSignOut,
}: RoomSidebarProps) {
  const [newRoomSlug, setNewRoomSlug] = useState("");
  const [joinInput, setJoinInput] = useState("");

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await onCreateRoom(newRoomSlug);
    if (ok) {
      setNewRoomSlug("");
    }
  };

  const handleJoin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = joinInput.trim();
    if (!trimmed) {
      return;
    }
    setJoinInput("");
    await onJoinRoom(trimmed);
  };

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        <section>
          <h2 className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Create Room
          </h2>
          <form onSubmit={handleCreate} className="mt-2 flex gap-1.5">
            <input
              type="text"
              value={newRoomSlug}
              onChange={(e) => setNewRoomSlug(e.target.value)}
              placeholder="e.g. sprint-wireframe"
              className="h-8 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
            />
            <button
              type="submit"
              disabled={creatingRoom}
              className="h-8 shrink-0 rounded-md bg-zinc-900 px-3 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 disabled:opacity-50"
            >
              {creatingRoom ? "..." : "Create"}
            </button>
          </form>
        </section>

        <section>
          <h2 className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Join Room
          </h2>
          <form onSubmit={handleJoin} className="mt-2 flex gap-1.5">
            <input
              type="text"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
              placeholder="Room ID (UUID) or slug"
              className="h-8 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
            />
            <button
              type="submit"
              className="h-8 shrink-0 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
            >
              Join
            </button>
          </form>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Recent Rooms
            </h2>
            <span className="font-mono text-[10px] text-zinc-400 tabular-nums">
              {savedRooms.length}
            </span>
          </div>

          {savedRooms.length === 0 ? (
            <p className="mt-2 rounded-md border border-dashed border-zinc-200 p-3 text-xs text-zinc-500">
              No rooms yet. Create one above to start collaborating.
            </p>
          ) : (
            <ul className="mt-2 space-y-1">
              {savedRooms.map((room) => {
                const key = room.roomId || room.slug;
                const isActive =
                  activeRoom &&
                  ((room.roomId && activeRoom.roomId === room.roomId) ||
                    (!room.roomId && activeRoom.slug === room.slug));

                return (
                  <li
                    key={key}
                    className={`group flex items-center justify-between rounded-md border px-2.5 py-2 transition-colors ${
                      isActive
                        ? "border-zinc-300 bg-zinc-100"
                        : "border-transparent hover:bg-zinc-50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectRoom(room)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-medium text-zinc-900">
                        {room.slug}
                      </div>
                      <div className="truncate font-mono text-[10px] text-zinc-500">
                        {room.roomId || "Joined via slug"}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveRoom(key)}
                      title="Remove from list"
                      className="ml-2 hidden rounded px-1.5 py-0.5 text-[11px] text-zinc-400 group-hover:inline-block hover:bg-zinc-200 hover:text-zinc-800"
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="border-t border-zinc-200 bg-zinc-50 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-zinc-900">
              {user?.email}
            </p>
            <p className="truncate font-mono text-[10px] text-zinc-500">
              ID {user?.userId.slice(0, 8)}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="shrink-0 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
