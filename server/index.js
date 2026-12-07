import "./env.js";
import app from "./app.js";
import { connectDB, disconnectDB } from "./db.js";
import { seedIfEmpty, DEMO_LOGIN } from "./seed.js";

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
