import "dotenv/config";
import express from "express";
import { getPool } from "./db/pool.js";

const app = express();

app.get("/health", async (_req, res) => {
  try {
    await getPool().query("SELECT 1");
    res.json({ status: "ok", service: "agentic-calendar-app", database: "up" });
  } catch {
    res.status(503).json({ status: "error", service: "agentic-calendar-app", database: "down" });
  }
});

let application: Promise<typeof import("./application.js")> | undefined;

app.use(async (req, res, next) => {
  try {
    application ??= import("./application.js");
    const { default: backend } = await application;
    backend(req, res, next);
  } catch (error) {
    console.error("Backend initialization failed", error instanceof Error ? error.name : "Unknown error");
    if (res.headersSent) return next(error);
    res.status(503).json({ error: "Backend initialization failed. Check runtime logs." });
  }
});

export default app;

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`Agentic Calendar App is running on port: ${port}`));
}
