import { FormEvent, useState } from "react";
import { getStoredUsername } from "../lib/storage";

interface WelcomeScreenProps {
  onEnter: (username: string) => void;
}

export function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  const [username, setUsername] = useState(getStoredUsername() ?? "");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed.length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }
    if (trimmed.length > 24) {
      setError("Username must be at most 24 characters");
      return;
    }
    if (!/^[a-zA-Z0-9_\- ]+$/.test(trimmed)) {
      setError("Only letters, numbers, spaces, hyphens, and underscores allowed");
      return;
    }
    setError("");
    onEnter(trimmed);
  };

  return (
    <div className="gradient-mesh flex min-h-full items-center justify-center p-4">
      <div className="glass w-full max-w-md rounded-2xl p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
            <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">RealTym Chat</h1>
          <p className="mt-2 text-sm text-slate-400">
            Multi-room real-time messaging. Pick a name and jump in.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-300">
              Display name
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Alex Chen"
              autoFocus
              maxLength={24}
              className="w-full rounded-xl border border-white/10 bg-surface-700 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
            {error && <p className="mt-1.5 text-sm text-rose-400">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-500 py-3 font-semibold text-white transition hover:bg-indigo-400 active:scale-[0.98]"
          >
            Continue to rooms
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          No account needed — just pick a name and start chatting.
        </p>
      </div>
    </div>
  );
}
