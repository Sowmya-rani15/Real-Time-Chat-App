import { FormEvent, useState } from "react";
import { formatRoomDate } from "../lib/format";
import type { Room } from "../types";
import { Avatar } from "./Avatar";

interface LobbyProps {
  username: string;
  rooms: Room[];
  isLoading: boolean;
  isJoining: boolean;
  error: string | null;
  onJoin: (room: Room) => void;
  onCreate: (name: string) => void;
  onBack: () => void;
}

export function Lobby({
  username,
  rooms,
  isLoading,
  isJoining,
  error,
  onJoin,
  onCreate,
  onBack,
}: LobbyProps) {
  const [newRoomName, setNewRoomName] = useState("");
  const [createError, setCreateError] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newRoomName.trim();
    if (trimmed.length < 2) {
      setCreateError("Room name must be at least 2 characters");
      return;
    }
    setCreateError("");
    onCreate(trimmed);
  };

  return (
    <div className="gradient-mesh flex min-h-full flex-col">
      <header className="glass border-b border-white/5 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={username} size="sm" online />
            <div>
              <p className="text-sm text-slate-400">Signed in as</p>
              <p className="font-semibold text-white">{username}</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="text-sm text-slate-400 transition hover:text-white"
          >
            Change name
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 p-4 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Chat Rooms</h2>
            <p className="text-sm text-slate-400">Join an existing room or create a new one</p>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            {showCreate ? "Cancel" : "+ New Room"}
          </button>
        </div>

        {showCreate && (
          <form
            onSubmit={handleCreate}
            className="glass mb-6 rounded-xl p-4"
          >
            <label htmlFor="roomName" className="mb-1.5 block text-sm font-medium text-slate-300">
              Room name
            </label>
            <div className="flex gap-2">
              <input
                id="roomName"
                type="text"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="e.g. General, Dev Team"
                maxLength={48}
                className="flex-1 rounded-xl border border-white/10 bg-surface-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={isJoining}
                className="rounded-xl bg-indigo-500 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
              >
                Create
              </button>
            </div>
            {createError && <p className="mt-1.5 text-sm text-rose-400">{createError}</p>}
          </form>
        )}

        {(error || createError) && !showCreate && error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          </div>
        ) : rooms.length === 0 ? (
          <div className="glass rounded-xl py-16 text-center">
            <p className="text-lg font-medium text-slate-300">No rooms yet</p>
            <p className="mt-1 text-sm text-slate-500">Create the first room to get started</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {rooms.map((room) => (
              <li key={room.id}>
                <button
                  onClick={() => onJoin(room)}
                  disabled={isJoining}
                  className="glass group flex w-full items-center justify-between rounded-xl px-4 py-4 text-left transition hover:border-indigo-500/30 hover:bg-surface-700/50 disabled:opacity-50"
                >
                  <div>
                    <p className="font-semibold text-white group-hover:text-indigo-300">
                      # {room.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {room.messageCount} message{room.messageCount !== 1 ? "s" : ""} · Created{" "}
                      {formatRoomDate(room.createdAt)}
                    </p>
                  </div>
                  <svg
                    className="h-5 w-5 text-slate-500 transition group-hover:text-indigo-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
