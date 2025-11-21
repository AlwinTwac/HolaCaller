import { RoomSnapshot, ParticipantState } from "../types/room";

class RoomRegistry {
  private rooms = new Map<string, RoomSnapshot>();

  getRoom(roomId: string): RoomSnapshot {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, { roomId, participants: [] });
    }
    return this.rooms.get(roomId)!;
  }

  addParticipant(roomId: string, participant: ParticipantState) {
    const room = this.getRoom(roomId);
    const exists = room.participants.some((p) => p.id === participant.id);
    if (!exists) {
      room.participants.push(participant);
    }
  }

  removeParticipant(roomId: string, participantId: string) {
    const room = this.getRoom(roomId);
    room.participants = room.participants.filter((p) => p.id !== participantId);
    if (!room.participants.length) {
      this.rooms.delete(roomId);
    }
  }

  updateMediaState(roomId: string, participantId: string, media: Partial<ParticipantState["media"]>) {
    const room = this.getRoom(roomId);
    room.participants = room.participants.map((participant) =>
      participant.id === participantId ? { ...participant, media: { ...participant.media, ...media } } : participant
    );
  }

  snapshot(roomId: string) {
    return this.getRoom(roomId);
  }
}

export const roomRegistry = new RoomRegistry();
