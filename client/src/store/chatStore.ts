import { create } from "zustand";
import type { AppView, Message, OnlineUser, Room } from "../types";

interface ChatState {
  view: AppView;
  username: string;
  rooms: Room[];
  activeRoom: Room | null;
  messages: Message[];
  onlineUsers: OnlineUser[];
  typingUsers: string[];
  isConnected: boolean;
  isLoadingRooms: boolean;
  isLoadingMessages: boolean;
  isJoining: boolean;
  error: string | null;
  sidebarOpen: boolean;

  setView: (view: AppView) => void;
  setUsername: (username: string) => void;
  setRooms: (rooms: Room[]) => void;
  addRoom: (room: Room) => void;
  setActiveRoom: (room: Room | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setOnlineUsers: (users: OnlineUser[]) => void;
  addTypingUser: (username: string) => void;
  removeTypingUser: (username: string) => void;
  clearTypingUsers: () => void;
  setConnected: (connected: boolean) => void;
  setLoadingRooms: (loading: boolean) => void;
  setLoadingMessages: (loading: boolean) => void;
  setJoining: (joining: boolean) => void;
  setError: (error: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  resetChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  view: "welcome",
  username: "",
  rooms: [],
  activeRoom: null,
  messages: [],
  onlineUsers: [],
  typingUsers: [],
  isConnected: false,
  isLoadingRooms: false,
  isLoadingMessages: false,
  isJoining: false,
  error: null,
  sidebarOpen: false,

  setView: (view) => set({ view }),
  setUsername: (username) => set({ username }),
  setRooms: (rooms) => set({ rooms }),

  addRoom: (room) =>
    set((state: ChatState) => ({
      rooms: [room, ...state.rooms.filter((r: Room) => r.id !== room.id)],
    })),

  setActiveRoom: (room) => set({ activeRoom: room }),

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state: ChatState) => ({
      messages: state.messages.some(
        (m: Message) => m.id === message.id
      )
        ? state.messages
        : [...state.messages, message],
    })),

  setOnlineUsers: (users) => set({ onlineUsers: users }),

  addTypingUser: (username) =>
    set((state: ChatState) => ({
      typingUsers: state.typingUsers.includes(username)
        ? state.typingUsers
        : [...state.typingUsers, username],
    })),

  removeTypingUser: (username) =>
    set((state: ChatState) => ({
      typingUsers: state.typingUsers.filter(
        (u: string) => u !== username
      ),
    })),

  clearTypingUsers: () => set({ typingUsers: [] }),

  setConnected: (connected) => set({ isConnected: connected }),

  setLoadingRooms: (loading) => set({ isLoadingRooms: loading }),

  setLoadingMessages: (loading) => set({ isLoadingMessages: loading }),

  setJoining: (joining) => set({ isJoining: joining }),

  setError: (error) => set({ error }),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  resetChat: () =>
    set({
      view: "lobby",
      activeRoom: null,
      messages: [],
      onlineUsers: [],
      typingUsers: [],
      isJoining: false,
      sidebarOpen: false,
    }),
}));