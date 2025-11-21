# HolaCaller

A modern, self-hostable video conferencing app inspired by Google Meet. Built with Next.js, WebRTC, and Socket.IO, deployable on Coolify.

## Features

- 🎥 Studio-quality video with adaptive bitrate
- 💬 In-call chat with timestamps
- 🎛️ Host controls (lock room, mute others, end meeting)
- 📱 Responsive glassmorphic UI
- 🪪 Persistent user identity via localStorage
- 🔐 HTTPS-ready with optional SSL certs
- 🚀 Deployable on Coolify (Docker)

## Quick Start (Local)

### Prerequisites

- Node.js 20+
- npm

### 1. Clone & Install

```bash
git clone <your-repo>
cd HolaCaller
npm install
cd client && npm install
```

### 2. (Optional) Add SSL Certs for HTTPS

Place `server.key` and `server.crt` in the project root. If not present, the server will fall back to HTTP.

### 3. Start Servers

```bash
# Terminal 1: signaling server
npm run dev

# Terminal 2: Next.js client
cd client && npm run dev
```

Visit `http://localhost:4000/meeting` (or `https://localhost:4000/meeting` if SSL is enabled).

Open the same link in another browser or device to test multi-user rooms.

## Architecture

- **Client**: Next.js (App Router, TypeScript, Tailwind)
- **State**: Zustand with localStorage persistence
- **Media**: WebRTC via `simple-peer`
- **Signaling**: Socket.IO server (Express)
- **Styling**: Glassmorphic theme with CSS variables

## Environment Variables

Create `.env` in the project root:

```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:4000
TURN_API_KEY=
TURN_API_SECRET=
```

## Deployment on Coolify

### 1. Prepare Dockerfile (root)

```dockerfile
# Multi-stage build (client + server)
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 4000
CMD ["npm", "start"]
```

### 2. Coolify Steps

- Create a new application (Docker).
- Set repository root as context.
- Add environment variables from above.
- Set port to `4000`.
- (Optional) mount SSL certs at `/app/server.key` and `/app/server.crt`.
- Deploy.

### 3. Next.js Client

Deploy the `client/` directory as a separate static site or Vercel app, pointing the Socket.IO client to your Coolify server URL.

## Development Notes

- Users get a persistent `currentUserId` via localStorage.
- First visitor becomes the host; others join as random guests.
- Chat and media toggles work locally; real-time sync requires Socket.IO wiring (next step).
- Remote video placeholders will show “Connecting…” until WebRTC signaling is implemented.

## Roadmap

- [ ] Socket.IO room join/leave sync across browsers
- [ ] WebRTC peer signaling for real video/audio
- [ ] Raise hand and reactions UI
- [ ] Recording and AI summaries (placeholder)
- [ ] Auth providers (NextAuth) and scheduled meetings
- [ ] TURN server integration for NAT traversal

## License

MIT
