import { spawn } from "node:child_process";

const migrate = spawn(process.execPath, ["scripts/migrate.mjs"], { stdio: "inherit" });
const code = await new Promise((resolve) => migrate.on("exit", resolve));
if (code !== 0) process.exit(typeof code === "number" ? code : 1);

const server = spawn(process.execPath, ["server.js"], { stdio: "inherit" });
server.on("exit", (exitCode) => process.exit(exitCode ?? 1));
