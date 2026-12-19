import { Router } from "express";
import { requireSession } from "../middleware/requireSession.js";
import { createCalendarConnectUrl, getCalendarConnection, refreshCalendarConnection } from "../services/connection.services.js";

export const connectionRouter = Router();
connectionRouter.use(requireSession);

connectionRouter.get("/", async (req, res) => {
  try {
    res.json({ connection: await getCalendarConnection(req.user!.userId) });
  } catch {
    res.status(500).json({ error: "Could not load connections." });
  }
});

connectionRouter.post("/connect", async (req, res) => {
  const refreshToken = typeof req.body?.refreshToken === "string" ? req.body.refreshToken : "";
  if (!refreshToken) {
    res.status(400).json({ error: "Refresh token required." });
    return;
  }
  const redirectUrl = `${(process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "")}/dashboard`;
  try {
    const result = await createCalendarConnectUrl({ userId: req.user!.userId, refreshToken, redirectUrl });
    res.json(result);
  } catch {
    res.status(502).json({ error: "Could not start Google Calendar connection. Check Descope configuration." });
  }
});

connectionRouter.post("/refresh-status", async (req, res) => {
  try {
    const connection = await refreshCalendarConnection({
      userId: req.user!.userId,
      authUserId: req.user!.authUserId,
    });
    res.json({ connection });
  } catch {
    res.status(502).json({ error: "Could not verify Google Calendar connection. Check server configuration." });
  }
});
