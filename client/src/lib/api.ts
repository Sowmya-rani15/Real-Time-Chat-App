import type { Message, Room } from "../types";

const API_BASE = "/api";

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? "Request failed");
  }
  return data as T;
}

export async function fetchRooms(): Promise<Room[]> {
  const res = await fetch(`${API_BASE}/rooms`);
  return handleResponse<Room[]>(res);
}

export async function createRoom(name: string): Promise<Room> {
  const res = await fetch(`${API_BASE}/rooms`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  return handleResponse<Room>(res);
}

export async function fetchMessages(roomId: string): Promise<Message[]> {
  const res = await fetch(`${API_BASE}/rooms/${roomId}/messages?limit=100`);
  return handleResponse<Message[]>(res);
}
