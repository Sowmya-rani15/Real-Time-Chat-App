# RealTym Chat

A production-quality, multi-room real-time chat application built as a full-stack TypeScript project. Users can create or join chat rooms, exchange messages in real time, see who is online, and return later to full message history.

## Features

| Requirement | Implementation |
|---|---|
| Room creation & joining | REST API + lobby UI to create/join rooms |
| Real-time messaging | Socket.IO WebSockets (instant delivery, no refresh) |
| Active user display | Live presence sidebar with online indicators |
| Message persistence | SQLite via Prisma — history survives restarts |
| Responsive UI | Mobile-first layout with collapsible sidebar |

### Bonus features
- Typing indicators
- Auto-reconnect with room re-join
- Input validation (Zod on server, client-side checks)
- Duplicate username prevention per room
- Connection status indicator
- Username remembered in localStorage

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 19 + Vite + Tailwind CSS 4 | Fast dev experience, modern UI |
| State | Zustand | Lightweight, predictable global state |
| Real-time | Socket.IO | Reliable WebSockets with auto-reconnect |
| Backend | Express 5 + TypeScript | Simple, well-understood HTTP + WS server |
| Database | SQLite + Prisma | Zero-config persistence, easy to run locally |
| Validation | Zod | Type-safe request validation |

## Architecture

```
┌─────────────┐     REST (/api/rooms)      ┌──────────────┐
│   React     │ ◄────────────────────────► │   Express    │
│   Client    │                            │   Server     │
│             │     WebSocket (Socket.IO)  │              │
│             │ ◄────────────────────────► │              │
└─────────────┘                            └──────┬───────┘
                                                  │
                                           ┌──────▼───────┐
                                           │ SQLite (Prisma)│
                                           │ Rooms, Messages│
                                           └──────────────┘
```

**Real-time flow:**
1. User joins a room → client fetches message history via REST, then emits `join_room` over Socket.IO
2. Server validates, tracks presence in memory, broadcasts updated user list
3. Messages are persisted to DB first, then broadcast to all room members
4. On disconnect, user is removed from presence and others are notified

**Trade-offs:**
- **In-memory presence** — fast and simple; resets on server restart (users re-join automatically). For production scale, Redis would be used.
- **SQLite** — perfect for demo/single-instance deploy; swap `DATABASE_URL` to PostgreSQL for multi-instance production.
- **No auth** — display-name only (per assignment scope); JWT/session auth would be the next step.

## Project Structure

```
RealTymChatApp/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── hooks/          # useChat — socket + API orchestration
│   │   ├── lib/            # API client, socket, utilities
│   │   └── store/          # Zustand state
│   └── vite.config.ts      # Dev proxy to backend
├── server/                 # Express + Socket.IO backend
│   ├── prisma/             # Database schema
│   └── src/
│       ├── routes/         # REST endpoints
│       ├── socket/         # WebSocket event handlers
│       ├── services/       # Presence tracking
│       └── lib/            # Prisma, validation
└── package.json            # Root scripts (dev, build, start)
```

## Getting Started

### Prerequisites
- Node.js 18+

### Install & Run (Development)

```bash
# From project root
npm install
npm run db:push
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api
- WebSocket: proxied through Vite dev server

### Production Build

```bash
npm run build
npm start
```

Serves the built React app and API from a single server on port 3001.

### Environment Variables

Copy `server/.env.example` to `server/.env`:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Server port |
| `CLIENT_URL` | `http://localhost:5173` | CORS origin for dev |
| `DATABASE_URL` | `file:./dev.db` | SQLite database path |

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/rooms` | List all rooms |
| `POST` | `/api/rooms` | Create room `{ name }` |
| `GET` | `/api/rooms/:id/messages` | Paginated message history |

### Socket.IO Events

| Event | Direction | Payload |
|---|---|---|
| `join_room` | Client → Server | `{ roomId, username }` |
| `leave_room` | Client → Server | `{ roomId }` |
| `send_message` | Client → Server | `{ roomId, username, content }` |
| `new_message` | Server → Client | `Message` object |
| `room_users` | Server → Client | `OnlineUser[]` |
| `user_joined` / `user_left` | Server → Client | `{ username, users }` |
| `typing_start` / `typing_stop` | Both | `{ roomId, username }` |

## Testing the App

1. Open http://localhost:5173 in two browser windows (or one normal + one incognito)
2. Enter different usernames
3. Create a room in one window — it appears in the other after refresh or when returning to lobby
4. Join the same room — messages and online users sync instantly
5. Refresh the page — message history loads from the database

## AI Disclosure

This project was built with AI assistance (Cursor). All architectural decisions, trade-offs, and implementation details were reviewed and are documented above. The candidate should be prepared to explain:
- Why Socket.IO over raw WebSockets
- How presence vs persistence are separated
- How reconnection re-joins rooms
- What would change for production scale

## License

MIT
