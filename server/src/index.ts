import http from "http";
import https from "https";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { env } from "./config/env";
import { roomRegistry } from "./core/room-registry";
import { ParticipantState } from "./types/room";
import { getHttpsOptions } from "./ssl";

const app = express();
app.use(cors({ origin: env.corsOrigin }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

const httpsOptions = getHttpsOptions();
const server = httpsOptions ? https.createServer(httpsOptions, app) : http.createServer(app);
const io = new Server(server, {
  cors: { origin: env.corsOrigin },
});

io.on("connection", (socket) => {
  socket.on("join-room", (payload: { roomId: string; participant: ParticipantState }) => {
    const { roomId, participant } = payload;
    socket.join(roomId);
    socket.join(participant.id);
    roomRegistry.addParticipant(roomId, participant);
    socket.to(roomId).emit("participant-joined", participant);
    socket.emit("room-snapshot", roomRegistry.snapshot(roomId));
  });

  // WebRTC signaling relay
  socket.on("peer-offer", ({ to, offer }: { to: string; offer: any }) => {
    socket.to(to).emit("peer-offer", { from: socket.id, offer });
  });

  socket.on("peer-answer", ({ to, answer }: { to: string; answer: any }) => {
    socket.to(to).emit("peer-answer", { from: socket.id, answer });
  });

  socket.on("peer-signal", ({ to, signal }: { to: string; signal: any }) => {
    socket.to(to).emit("peer-signal", { from: socket.id, signal });
  });

  socket.on("toggle-media", ({ roomId, participantId, media }: { roomId: string; participantId: string; media: Partial<ParticipantState["media"]> }) => {
    roomRegistry.updateMediaState(roomId, participantId, media);
    socket.to(roomId).emit("media-updated", { participantId, media });
  });

  socket.on("leave-room", ({ roomId, participantId }: { roomId: string; participantId: string }) => {
    socket.leave(roomId);
    roomRegistry.removeParticipant(roomId, participantId);
    socket.to(roomId).emit("participant-left", participantId);
  });

  socket.on("disconnecting", () => {
    for (const roomId of socket.rooms) {
      if (roomId === socket.id) continue;
      roomRegistry.removeParticipant(roomId, socket.id);
      socket.to(roomId).emit("participant-left", socket.id);
    }
  });
});

server.listen(env.port, () => {
  const protocol = httpsOptions ? "https" : "http";
  console.log(`HolaCaller signaling server listening on ${protocol}://localhost:${env.port}`);
});
