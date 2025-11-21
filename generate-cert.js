// Generate self‑signed cert/key for dev HTTPS using selfsigned
import selfsigned from "selfsigned";
import fs from "fs";

const attrs = [{ name: "commonName", value: "localhost" }];
const pems = selfsigned.generate(attrs, { days: 365, keySize: 2048 });

fs.writeFileSync("server.crt", pems.cert);
fs.writeFileSync("server.key", pems.private);
console.log("✅ Created server.crt and server.key (dev)");
