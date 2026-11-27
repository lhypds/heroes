const fs = require("fs");
const path = require("path");

const env = {};
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) env[match[1]] = (match[2] || "").trim();
  }
}

const PM2_NAME = env.PM2_NAME || "heroes";

// One process on one port. The page is served by `vite preview`, and the
// account check rides along on the same server under /api (api/plugin.js), so
// there is nothing else to start and nothing to proxy.
module.exports = {
  apps: [
    {
      name: PM2_NAME,
      script: "pnpm",
      // The port is vite.config.js's to read off PORT in .env, the same one
      // `pnpm run dev` listens on; only the binding is said here.
      // No `--` before the flag: pnpm hands it to vite as written, and vite
      // drops everything after one, leaving it on localhost alone.
      args: "run preview --host",
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        // What the check reads GitHub with. `gh auth token` is not there for
        // the process PM2 starts, so it comes from .env.
        GITHUB_TOKEN: env.GITHUB_TOKEN || "",
      },
    },
  ],
};
