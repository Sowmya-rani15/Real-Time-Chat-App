export interface OnlineUser {
  socketId: string;
  username: string;
  joinedAt: string;
}

export interface RoomPresence {
  roomId: string;
  users: OnlineUser[];
}

export interface ServerToClientEvents {
  room_users: (users: OnlineUser[]) => void;
  new_message: (message: SerializedMessage) => void;
  user_joined: (payload: { username: string; users: OnlineUser[] }) => void;
  user_left: (payload: { username: string; users: OnlineUser[] }) => void;
  typing_start: (payload: { username: string }) => void;
  typing_stop: (payload: { username: string }) => void;
  error: (payload: { message: string }) => void;
}

export interface ClientToServerEvents {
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

export interface SerializedMessage {
  id: string;
  content: string;
  username: string;
  roomId: string;
  createdAt: string;
}

export interface SocketData {
  username?: string;
  roomId?: string;
}
