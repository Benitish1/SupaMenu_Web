// Vercel serverless entry: every /api/* request is routed here (see vercel.json).
import mongoose from "mongoose";
import app from "../server/app.js";
import { seedIfEmpty } from "../server/seed.js";

let ready = null;

async function init() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await seedIfEmpty();
}

export default async function handler(req, res) {
  try {
    ready ??= init().catch((err) => {
      ready = null; // retry on the next request
      throw err;
    });
    await ready;
  } catch (err) {
    console.error(err);
    return res.status(503).json({ message: "The service is starting up or unavailable. Please try again shortly." });
  }
  return app(req, res);
}
