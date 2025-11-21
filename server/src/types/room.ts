export type MediaState = {
  audio: boolean;
  video: boolean;
  screen: boolean;
  handRaised: boolean;
};

export type ParticipantState = {
  id: string;
  name: string;
  role: "host" | "guest";
  joinedAt: number;
  media: MediaState;
};

export type RoomSnapshot = {
  roomId: string;
  participants: ParticipantState[];
};
