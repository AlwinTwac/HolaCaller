# Deploy HolaCaller on Coolify

## Overview

HolaCaller consists of:
- **Signaling server** (Node.js, Express, Socket.IO)
- **Next.js client** (frontend)

Both can be deployed on Coolify. The signaling server should be deployed first, then the client configured to point to it.

## 1. Signaling Server (Docker)

Create a `Dockerfile` in the project root:

```dockerfile
# Multi-stage build
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY tsconfig.json ./
COPY server ./server
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 4000
CMD ["npm", "start"]
```

### 1.1 Coolify Steps

1. **Create Application**: New → Docker.
2. **Repository**: Point to your repo root.
3. **Build Context**: `/` (root).
4. **Dockerfile Path**: `./Dockerfile`.
5. **Port**: `4000`.
6. **Environment Variables**:
   ```
   NODE_ENV=production
   PORT=4000
   CORS_ORIGIN=https://your-client-domain.com
   TURN_API_KEY=
   TURN_API_SECRET=
   ```
7. **(Optional) SSL Certs**: Mount `server.key` and `server.crt` at `/app/` to enable HTTPS.
8. Deploy.

## 2. Next.js Client (Static)

Option A: Deploy as a static site on Coolify (Vercel/Netlify style).

```dockerfile
# client/Dockerfile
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
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

- Set `NEXT_PUBLIC_SIGNALING_URL=https://your-signaling-domain.com` in the client’s environment.
- Deploy; ensure the signaling URL is reachable from the client.

Option B: Deploy to Vercel/Netlify and set `NEXT_PUBLIC_SIGNALING_URL` to your Coolify signaling server.

## 3. Network & CORS

- Ensure the signaling server’s `CORS_ORIGIN` includes the client URL(s).
- If using HTTPS on the signaling server, the client must also be served over HTTPS (WebRTC requires secure context unless using localhost).

## 4. TURN Server (Optional for NAT Traversal)

For production, add a TURN server (e.g., coturn) and set `TURN_API_KEY`/`TURN_API_SECRET` in the signaling server env. Update the client to fetch ICE servers from an endpoint.

## 5. Verify

1. Open the client; create a meeting.
2. Copy the invite link.
3. Open the link in another browser/device.
4. Both participants should appear and exchange video/audio.

## 6. Troubleshooting

- **No video/audio**: Check browser permissions; ensure HTTPS.
- **Participants not syncing**: Verify Socket.IO connection in console; check CORS.
- **Cannot connect peers**: Ensure STUN/TURN servers are reachable; check firewall rules.

## 7. Scaling

- Use a sticky session or Socket.IO redis adapter for multi-instance signaling servers.
- For large meetings, consider SFU (e.g., LiveKit) instead of full mesh.
