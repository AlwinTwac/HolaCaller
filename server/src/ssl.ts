import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const keyPath = resolve(process.cwd(), "server.key");
const certPath = resolve(process.cwd(), "server.crt");

export function getHttpsOptions() {
  if (existsSync(keyPath) && existsSync(certPath)) {
    return {
      key: readFileSync(keyPath),
      cert: readFileSync(certPath),
    };
  }
  return null;
}
