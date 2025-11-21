import { config } from "dotenv";

config();

const required = (value: string | undefined, fallback?: string): string => {
  if (value) return value;
  if (fallback !== undefined) return fallback;
  throw new Error("Missing required environment variable");
};

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  corsOrigin: required(process.env.CORS_ORIGIN, "*"),
  turnApiKey: process.env.TURN_API_KEY ?? "",
  turnApiSecret: process.env.TURN_API_SECRET ?? "",
};
