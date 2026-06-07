import { z } from "zod";

export const usernameSchema = z
  .string()
  .trim()
  .min(2, "Username must be at least 2 characters")
  .max(24, "Username must be at most 24 characters")
  .regex(
    /^[a-zA-Z0-9_\- ]+$/,
    "Username can only contain letters, numbers, spaces, hyphens, and underscores"
  );

export const roomNameSchema = z
  .string()
  .trim()
  .min(2, "Room name must be at least 2 characters")
  .max(48, "Room name must be at most 48 characters")
  .regex(
    /^[a-zA-Z0-9_\- ]+$/,
    "Room name can only contain letters, numbers, spaces, hyphens, and underscores"
  );

export const messageSchema = z
  .string()
  .trim()
  .min(1, "Message cannot be empty")
  .max(2000, "Message must be at most 2000 characters");

export const createRoomSchema = z.object({
  name: roomNameSchema,
});

export const joinRoomSchema = z.object({
  roomId: z.string().uuid("Invalid room ID"),
  username: usernameSchema,
});

export const sendMessageSchema = z.object({
  roomId: z.string().uuid("Invalid room ID"),
  username: usernameSchema,
  content: messageSchema,
});
