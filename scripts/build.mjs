import { execFileSync } from "node:child_process";

const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

function run(args) {
  execFileSync(npxCmd, args, { stdio: "inherit" });
}

if (process.env.VERCEL === "1" && process.env.DATABASE_URL) {
  console.log("🔄 VERCEL=1 detected with DATABASE_URL — syncing Prisma schema...");
  run(["prisma", "db", "push"]);
}

run(["next", "build"]);
