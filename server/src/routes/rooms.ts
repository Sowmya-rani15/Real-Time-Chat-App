import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { createRoomSchema } from "../lib/validation.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        createdAt: true,
        _count: { select: { messages: true } },
      },
    });

    res.json(
      rooms.map((room) => ({
        id: room.id,
        name: room.name,
        createdAt: room.createdAt.toISOString(),
        messageCount: room._count.messages,
      }))
    );
  } catch {
    res.status(500).json({ error: "Failed to fetch rooms" });
  }
});

router.post("/", async (req, res) => {
  const parsed = createRoomSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.errors[0]?.message ?? "Invalid room data",
    });
  }

  const normalizedName = parsed.data.name.replace(/\s+/g, " ");

  try {
    const rooms = await prisma.room.findMany({ select: { id: true, name: true } });
    const existing = rooms.find(
      (room) => room.name.toLowerCase() === normalizedName.toLowerCase()
    );

    if (existing) {
      return res.status(409).json({ error: "A room with this name already exists" });
    }

    const room = await prisma.room.create({
      data: { name: normalizedName },
    });

    res.status(201).json({
      id: room.id,
      name: room.name,
      createdAt: room.createdAt.toISOString(),
      messageCount: 0,
    });
  } catch {
    res.status(500).json({ error: "Failed to create room" });
  }
});

router.get("/:roomId/messages", async (req, res) => {
  const { roomId } = req.params;
  const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
  const before = req.query.before as string | undefined;

  try {
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    const messages = await prisma.message.findMany({
      where: {
        roomId,
        ...(before ? { createdAt: { lt: new Date(before) } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    res.json(
      messages.reverse().map((msg) => ({
        id: msg.id,
        content: msg.content,
        username: msg.username,
        roomId: msg.roomId,
        createdAt: msg.createdAt.toISOString(),
      }))
    );
  } catch {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

export default router;
