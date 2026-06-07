import type { OnlineUser } from "../types";
import { Avatar } from "./Avatar";

interface OnlineUsersProps {
  users: OnlineUser[];
  currentUsername: string;
}

export function OnlineUsers({ users, currentUsername }: OnlineUsersProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/5 px-4 py-4">
        <h3 className="text-sm font-semibold text-white">Online</h3>
        <p className="text-xs text-slate-500">
          {users.length} user{users.length !== 1 ? "s" : ""} active
        </p>
      </div>

      <ul className="flex-1 space-y-1 overflow-y-auto p-3">
        {users.length === 0 ? (
          <li className="px-2 py-4 text-center text-sm text-slate-500">No one here yet</li>
        ) : (
          users.map((user) => (
            <li
              key={user.socketId}
              className="flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-white/5"
            >
              <Avatar name={user.username} size="sm" online />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-200">
                  {user.username}
                  {user.username === currentUsername && (
                    <span className="ml-1 text-xs text-indigo-400">(you)</span>
                  )}
                </p>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
