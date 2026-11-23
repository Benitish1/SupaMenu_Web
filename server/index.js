import "./env.js";
import express from "express";
import cors from "cors";
import { connectDB, disconnectDB } from "./db.js";
import { seedIfEmpty, DEMO_LOGIN } from "./seed.js";
import auth from "./controllers/auth.js";
import restaurant from "./controllers/restaurant.js";
import menu from "./controllers/menu.js";
import orders from "./controllers/orders.js";
import stats from "./controllers/stats.js";
import publicApi from "./controllers/public.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "8mb" })); // room for compressed image uploads

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", auth);
app.use("/api/restaurant", restaurant);
app.use("/api/menu", menu);
app.use("/api/orders", orders);
app.use("/api/stats", stats);
app.use("/api/public", publicApi);

app.use("/api", (req, res) => res.status(404).json({ message: "Not found." }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });
  if (err.type === "entity.too.large") return res.status(413).json({ message: "That image is too large. Try a smaller one." });
  console.error(err);
  res.status(500).json({ message: "Something went wrong on our side. Please try again." });
});

const port = Number(process.env.PORT) || 5200;

await connectDB();
if (await seedIfEmpty()) {
  console.log(`✓ Demo data created — sign in with ${DEMO_LOGIN.email} / ${DEMO_LOGIN.password}`);
}

const server = app.listen(port, () => console.log(`✓ API running on http://localhost:${port}`));
server.on("error", async (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`✗ Port ${port} is already in use — is another copy of the server running? Stop it, or set PORT to use a different port.`);
  } else console.error(err);
  await disconnectDB();
  process.exit(1);
});

const shutdown = async () => {
  server.close();
  await disconnectDB();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
