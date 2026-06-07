export interface Room {
  id: string;
  name: string;
  createdAt: string;
  messageCount: number;
}

export interface Message {
  id: string;
  content: string;
  username: string;
  roomId: string;
  createdAt: string;
}

export interface OnlineUser {
  socketId: string;
  username: string;
  joinedAt: string;
}

export type AppView = "welcome" | "lobby" | "chat";
