import type { Server, Socket } from "socket.io";
import { prisma } from "../lib/prisma.js";
import { joinRoomSchema, sendMessageSchema } from "../lib/validation.js";
import {
  addUserToRoom,
  getRoomUsers,
  isUsernameTakenInRoom,
  removeUserFromRoom,
} from "../services/presence.js";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  SocketData,
} from "../types/index.js";

type AppSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

export function registerSocketHandlers(
  io: Server<
    ClientToServerEvents,
    ServerToClientEvents,
    Record<string, never>,
    SocketData
  >
) {
  io.on("connection", (socket: AppSocket) => {
    socket.on("join_room", async ({ roomId, username }) => {
      const parsed = joinRoomSchema.safeParse({ roomId, username });
      if (!parsed.success) {
        socket.emit("error", {
          message: parsed.error.errors[0]?.message ?? "Invalid join request",
        });
        return;
      }

      const { roomId: validRoomId, username: validUsername } = parsed.data;

      try {
        const room = await prisma.room.findUnique({
          where: { id: validRoomId },
        });
        if (!room) {
          socket.emit("error", { message: "Room not found" });
          return;
        }

        if (isUsernameTakenInRoom(validRoomId, validUsername, socket.id)) {
          socket.emit("error", {
            message: "This username is already active in the room",
          });
          return;
        }

        if (socket.data.roomId) {
          await handleLeave(socket, io);
        }

        await socket.join(validRoomId);
        socket.data.roomId = validRoomId;
        socket.data.username = validUsername;

        const users = addUserToRoom(validRoomId, socket.id, validUsername);

        socket.emit("room_users", users);
        socket.to(validRoomId).emit("user_joined", {
          username: validUsername,
          users,
        });
      } catch {
        socket.emit("error", { message: "Failed to join room" });
      }
    });

    socket.on("leave_room", async () => {
      await handleLeave(socket, io);
    });

    socket.on("send_message", async ({ roomId, username, content }) => {
      const parsed = sendMessageSchema.safeParse({ roomId, username, content });
      if (!parsed.success) {
        socket.emit("error", {
          message: parsed.error.errors[0]?.message ?? "Invalid message",
        });
        return;
      }

      if (
        socket.data.roomId !== parsed.data.roomId ||
        socket.data.username !== parsed.data.username
      ) {
        socket.emit("error", { message: "You are not in this room" });
        return;
      }

      try {
        const message = await prisma.message.create({
          data: {
            roomId: parsed.data.roomId,
            username: parsed.data.username,
            content: parsed.data.content,
          },
        });

        const serialized = {
          id: message.id,
          content: message.content,
          username: message.username,
          roomId: message.roomId,
          createdAt: message.createdAt.toISOString(),
        };

        io.to(parsed.data.roomId).emit("new_message", serialized);
      } catch {
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    socket.on("typing_start", ({ roomId, username }) => {
      if (socket.data.roomId !== roomId || socket.data.username !== username) {
        return;
      }
      socket.to(roomId).emit("typing_start", { username });
    });

    socket.on("typing_stop", ({ roomId, username }) => {
      if (socket.data.roomId !== roomId || socket.data.username !== username) {
        return;
      }
      socket.to(roomId).emit("typing_stop", { username });
    });

    socket.on("disconnect", async () => {
      await handleLeave(socket, io);
    });
  });
}

async function handleLeave(socket: AppSocket, io: Server) {
  const roomId = socket.data.roomId;
  const username = socket.data.username;

  if (!roomId) return;

  const { username: removedUsername, users } = removeUserFromRoom(
    roomId,
    socket.id
  );

  await socket.leave(roomId);
  socket.data.roomId = undefined;
  socket.data.username = undefined;

  const displayName = removedUsername ?? username;
  if (displayName) {
    io.to(roomId).emit("user_left", { username: displayName, users });
  }
}
