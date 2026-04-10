/**
 * Manual product sync script.
 * Usage: pnpm seed
 *
 * Requires environment variables to be set in .env.local
 */

import { readFileSync } from "fs";
import { resolve } from "path";

// Parse .env.local manually so we don't need dotenv as a dependency
function loadEnvLocal() {
  try {
    const envPath = resolve(process.cwd(), ".env.local");
    const content = readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env.local not found — rely on existing env vars
  }
}

loadEnvLocal();

const BASE_URL = "http://localhost:3000";

async function seed() {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("CRON_SECRET not set in environment");
    process.exit(1);
  }

  console.log("Starting product sync...");
  console.log(`Calling ${BASE_URL}/api/products/sync`);

  try {
    const res = await fetch(`${BASE_URL}/api/products/sync`, {
      headers: {
        "x-cron-secret": secret,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Sync failed:", data);
      process.exit(1);
    }

    console.log("Sync complete:", data);
  } catch (error) {
    console.error("Failed to connect to local server:", error);
    console.log("Make sure the dev server is running: pnpm dev");
    process.exit(1);
  }
}

seed();
