import { useCallback, useEffect } from "react";
import * as api from "../lib/api";
import { connectSocket, getSocket } from "../lib/socket";
import { setStoredUsername } from "../lib/storage";
import { useChatStore } from "../store/chatStore";
import type { Room } from "../types";

export function useChat() {
  const store = useChatStore();

  const loadRooms = useCallback(async () => {
    store.setLoadingRooms(true);
    store.setError(null);
    try {
      const rooms = await api.fetchRooms();
      store.setRooms(rooms);
    } catch (err) {
      store.setError(err instanceof Error ? err.message : "Failed to load rooms");
    } finally {
      store.setLoadingRooms(false);
    }
  }, [store]);

  const setupSocket = useCallback(() => {
    const socket = connectSocket();

    socket.on("connect", () => store.setConnected(true));
    socket.on("disconnect", () => store.setConnected(false));
    socket.on("room_users", (users) => store.setOnlineUsers(users));
    socket.on("new_message", (message) => store.addMessage(message));
    socket.on("user_joined", ({ users }) => store.setOnlineUsers(users));
    socket.on("user_left", ({ users }) => store.setOnlineUsers(users));
    socket.on("typing_start", ({ username }) => store.addTypingUser(username));
    socket.on("typing_stop", ({ username }) => store.removeTypingUser(username));
    socket.on("error", ({ message }) => {
      store.setError(message);
      store.setJoining(false);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("room_users");
      socket.off("new_message");
      socket.off("user_joined");
      socket.off("user_left");
      socket.off("typing_start");
      socket.off("typing_stop");
      socket.off("error");
    };
  }, [store]);

  const enterLobby = useCallback(
    (username: string) => {
      const trimmed = username.trim();
      store.setUsername(trimmed);
      setStoredUsername(trimmed);
      store.setView("lobby");
      loadRooms();
    },
    [store, loadRooms]
  );

  const joinRoom = useCallback(
    async (room: Room) => {
      store.setJoining(true);
      store.setError(null);
      store.setActiveRoom(room);
      store.setMessages([]);
      store.setOnlineUsers([]);
      store.clearTypingUsers();

      try {
        const messages = await api.fetchMessages(room.id);
        store.setMessages(messages);

        const socket = getSocket();
        if (!socket.connected) socket.connect();

        socket.emit("join_room", {
          roomId: room.id,
          username: store.username,
        });

        store.setView("chat");
      } catch (err) {
        store.setError(err instanceof Error ? err.message : "Failed to join room");
        store.setActiveRoom(null);
      } finally {
        store.setJoining(false);
      }
    },
    [store]
  );

  const createAndJoinRoom = useCallback(
    async (name: string) => {
      store.setError(null);
      try {
        const room = await api.createRoom(name);
        store.addRoom(room);
        await joinRoom(room);
      } catch (err) {
        store.setError(err instanceof Error ? err.message : "Failed to create room");
      }
    },
    [store, joinRoom]
  );

  const leaveRoom = useCallback(() => {
    const socket = getSocket();
    const roomId = store.activeRoom?.id;
    if (roomId && socket.connected) {
      socket.emit("leave_room", { roomId });
    }
    store.resetChat();
    loadRooms();
  }, [store, loadRooms]);

  const sendMessage = useCallback(
    (content: string) => {
      const roomId = store.activeRoom?.id;
      if (!roomId) return;

      getSocket().emit("send_message", {
        roomId,
        username: store.username,
        content,
      });
    },
    [store.activeRoom, store.username]
  );

  const emitTypingStart = useCallback(() => {
    const roomId = store.activeRoom?.id;
    if (!roomId) return;
    getSocket().emit("typing_start", { roomId, username: store.username });
  }, [store.activeRoom, store.username]);

  const emitTypingStop = useCallback(() => {
    const roomId = store.activeRoom?.id;
    if (!roomId) return;
    getSocket().emit("typing_stop", { roomId, username: store.username });
  }, [store.activeRoom, store.username]);

  useEffect(() => {
    const cleanup = setupSocket();
    return cleanup;
  }, [setupSocket]);

  useEffect(() => {
    const socket = getSocket();
    const handleReconnect = () => {
      const roomId = useChatStore.getState().activeRoom?.id;
      const username = useChatStore.getState().username;
      if (roomId && username) {
        socket.emit("join_room", { roomId, username });
      }
    };
    socket.io.on("reconnect", handleReconnect);
    return () => {
      socket.io.off("reconnect", handleReconnect);
    };
  }, []);

  return {
    ...store,
    loadRooms,
    enterLobby,
    joinRoom,
    createAndJoinRoom,
    leaveRoom,
    sendMessage,
    emitTypingStart,
    emitTypingStop,
  };
}
