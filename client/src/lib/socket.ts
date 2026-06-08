import { io, Socket } from "socket.io-client";
import type { Message, OnlineUser } from "../types";

interface ServerToClientEvents {
  room_users: (users: OnlineUser[]) => void;
  new_message: (message: Message) => void;
  user_joined: (payload: { username: string; users: OnlineUser[] }) => void;
  user_left: (payload: { username: string; users: OnlineUser[] }) => void;
  typing_start: (payload: { username: string }) => void;
  typing_stop: (payload: { username: string }) => void;
  error: (payload: { message: string }) => void;
}

interface ClientToServerEvents {
  join_room: (payload: { roomId: string; username: string }) => void;
  leave_room: (payload: { roomId: string }) => void;
  send_message: (payload: {
    roomId: string;
    username: string;
    content: string;
  }) => void;
  typing_start: (payload: { roomId: string; username: string }) => void;
  typing_stop: (payload: { roomId: string; username: string }) => void;
}

const SOCKET_URL =
  "https://real-time-chat-app-1-9a4u.onrender.com";

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      transports: ["websocket", "polling"],
    });
  }

  return socket;
}

export function connectSocket() {
  const s = getSocket();

  if (!s.connected) {
    s.connect();
  }

  return s;
}

export function disconnectSocket() {
  if (socket?.connected) {
    socket.disconnect();
  }
}