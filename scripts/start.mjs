import { spawn } from "node:child_process";

if (!(process.env.DATABASE_URL ?? "").trim()) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}
if (!(process.env.AUTH_SECRET ?? "").trim()) {
  console.error("AUTH_SECRET is required");
  process.exit(1);
}

process.env.PORT = process.env.PORT?.trim() || "3000";
process.env.HOSTNAME = "0.0.0.0";

const migrate = spawn(process.execPath, ["scripts/migrate.mjs"], { stdio: "inherit", env: process.env });
const code = await new Promise((resolve) => migrate.on("exit", resolve));
if (code !== 0) process.exit(typeof code === "number" ? code : 1);

const server = spawn(process.execPath, ["server.js"], { stdio: "inherit", env: process.env });
server.on("exit", (exitCode) => process.exit(exitCode ?? 1));
