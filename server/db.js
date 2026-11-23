import mongoose from "mongoose";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let embedded = null;

/**
 * Connects to MONGODB_URI (or a local MongoDB on the default port).
 * If none is reachable and USE_EMBEDDED_DB isn't "false", starts a bundled
 * MongoDB whose data persists in server/.mongo-data, so the app works with
 * zero setup during development.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/supamenu";
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    console.log(`✓ Connected to MongoDB at ${uri.replace(/\/\/.*@/, "//***@")}`);
    return;
  } catch (err) {
    if (process.env.MONGODB_URI || process.env.USE_EMBEDDED_DB === "false") {
      console.error("✗ Could not connect to MongoDB:", err.message);
      process.exit(1);
    }
    console.warn("! No MongoDB found on localhost — starting the bundled database (first run downloads it, ~1 min)…");
  }

  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const dbPath = path.join(__dirname, ".mongo-data");
  fs.mkdirSync(dbPath, { recursive: true });
  embedded = await MongoMemoryServer.create({
    instance: { dbPath, storageEngine: "wiredTiger" },
  });
  await mongoose.connect(embedded.getUri("supamenu"));
  console.log(`✓ Bundled MongoDB running (data saved in server/.mongo-data)`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (embedded) await embedded.stop({ doCleanup: false });
}
