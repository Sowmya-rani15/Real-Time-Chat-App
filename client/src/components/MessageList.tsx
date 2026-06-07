import { useEffect, useRef } from "react";
import { formatMessageTime } from "../lib/format";
import type { Message } from "../types";
import { Avatar } from "./Avatar";

interface MessageListProps {
  messages: Message[];
  currentUsername: string;
  isLoading: boolean;
}

export function MessageList({ messages, currentUsername, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="text-slate-400">No messages yet</p>
        <p className="mt-1 text-sm text-slate-500">Be the first to say hello!</p>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
      {messages.map((msg, index) => {
        const isOwn = msg.username === currentUsername;
        const showAvatar =
          index === 0 || messages[index - 1].username !== msg.username;

        return (
          <div
            key={msg.id}
            className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}
          >
            {showAvatar ? (
              <Avatar name={msg.username} size="sm" />
            ) : (
              <div className="w-8 shrink-0" />
            )}
            <div className={`max-w-[75%] ${isOwn ? "items-end" : ""}`}>
              {showAvatar && (
                <div className={`mb-1 flex items-center gap-2 ${isOwn ? "flex-row-reverse" : ""}`}>
                  <span className="text-xs font-semibold text-slate-300">
                    {isOwn ? "You" : msg.username}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatMessageTime(msg.createdAt)}
                  </span>
                </div>
              )}
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isOwn
                    ? "rounded-tr-sm bg-indigo-500 text-white"
                    : "rounded-tl-sm bg-surface-600 text-slate-100"
                }`}
              >
                {msg.content}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
