import type { OnlineUser } from "../types/index.js";

const roomUsers = new Map<string, Map<string, OnlineUser>>();

export function addUserToRoom(
  roomId: string,
  socketId: string,
  username: string
): OnlineUser[] {
  if (!roomUsers.has(roomId)) {
    roomUsers.set(roomId, new Map());
  }

  const users = roomUsers.get(roomId)!;
  users.set(socketId, {
    socketId,
    username,
    joinedAt: new Date().toISOString(),
  });

  return getRoomUsers(roomId);
}

export function removeUserFromRoom(
  roomId: string,
  socketId: string
): { username: string | null; users: OnlineUser[] } {
  const users = roomUsers.get(roomId);
  if (!users) {
    return { username: null, users: [] };
  }

  const removed = users.get(socketId);
  users.delete(socketId);

  if (users.size === 0) {
    roomUsers.delete(roomId);
  }

  return {
    username: removed?.username ?? null,
    users: getRoomUsers(roomId),
  };
}

export function getRoomUsers(roomId: string): OnlineUser[] {
  const users = roomUsers.get(roomId);
  if (!users) return [];

  return Array.from(users.values()).sort((a, b) =>
    a.username.localeCompare(b.username)
  );
}

export function isUsernameTakenInRoom(
  roomId: string,
  username: string,
  excludeSocketId?: string
): boolean {
  const users = roomUsers.get(roomId);
  if (!users) return false;

  const normalized = username.toLowerCase();
  for (const [socketId, user] of users) {
    if (socketId === excludeSocketId) continue;
    if (user.username.toLowerCase() === normalized) return true;
  }
  return false;
}
