import type { Message, OnlineUser, Room } from "../types";
import { MessageInput } from "./MessageInput";
import { MessageList } from "./MessageList";
import { OnlineUsers } from "./OnlineUsers";

interface ChatRoomProps {
  room: Room;
  username: string;
  messages: Message[];
  onlineUsers: OnlineUser[];
  typingUsers: string[];
  isConnected: boolean;
  isLoadingMessages: boolean;
  isJoining: boolean;
  error: string | null;
  sidebarOpen: boolean;
  onLeave: () => void;
  onSend: (content: string) => void;
  onTypingStart: () => void;
  onTypingStop: () => void;
  onToggleSidebar: () => void;
}

export function ChatRoom({
  room,
  username,
  messages,
  onlineUsers,
  typingUsers,
  isConnected,
  isLoadingMessages,
  isJoining,
  error,
  sidebarOpen,
  onLeave,
  onSend,
  onTypingStart,
  onTypingStop,
  onToggleSidebar,
}: ChatRoomProps) {
  const othersTyping = typingUsers.filter((u) => u !== username);

  return (
    <div className="flex h-full flex-col bg-surface-900">
      <header className="glass flex items-center justify-between border-b border-white/5 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Toggle online users"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <div>
            <h2 className="font-bold text-white"># {room.name}</h2>
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 ${
                  isConnected ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isConnected ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
                  }`}
                />
                {isConnected ? "Connected" : "Reconnecting..."}
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-500">
                {onlineUsers.length} online
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onLeave}
          className="rounded-lg px-3 py-1.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          Leave
        </button>
      </header>

      {error && (
        <div className="border-b border-rose-500/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-300 sm:px-6">
          {error}
        </div>
      )}

      <div className="relative flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <MessageList
            messages={messages}
            currentUsername={username}
            isLoading={isLoadingMessages || isJoining}
          />

          {othersTyping.length > 0 && (
            <div className="px-4 pb-1 text-xs text-slate-500 sm:px-6">
              {othersTyping.length === 1
                ? `${othersTyping[0]} is typing...`
                : `${othersTyping.slice(0, 2).join(", ")}${othersTyping.length > 2 ? " and others" : ""} are typing...`}
            </div>
          )}

          <MessageInput
            onSend={onSend}
            onTypingStart={onTypingStart}
            onTypingStop={onTypingStop}
            disabled={!isConnected || isJoining}
          />
        </div>

        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "translate-x-full"
          } glass absolute right-0 top-0 z-20 h-full w-64 border-l border-white/5 transition-transform duration-200 lg:static lg:translate-x-0 lg:w-56`}
        >
          <OnlineUsers users={onlineUsers} currentUsername={username} />
        </aside>

        {sidebarOpen && (
          <div
            className="absolute inset-0 z-10 bg-black/40 lg:hidden"
            onClick={onToggleSidebar}
          />
        )}
      </div>
    </div>
  );
}
