const fs = require("node:fs");

// Load PORT before the Next.js CLI chooses its listening port.
if (fs.existsSync(".env")) process.loadEnvFile(".env");

const url = new URL(process.env.APP_URL || "http://localhost");
if (url.protocol !== "http:" || url.host !== url.hostname ||
    url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
  throw new Error("Use APP_URL=http://localhost and set PORT separately.");
}

process.argv.push("--hostname", url.hostname);
require("next/dist/bin/next");
