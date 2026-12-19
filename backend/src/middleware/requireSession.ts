import type { Request, Response, NextFunction } from "express";
import { getDescopeClient } from "../config/descope.js";
import { ensureUser } from "../repositories/user.repository.js";

export type AuthContext = {
  authUserId: string;
  userId: string;
  email?: string;
  name?: string;
  token: Record<string, unknown>;
};

export async function requireSession(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
  if (!token) {
    res.status(401).json({ error: "Unauthorized", success: false });
    return;
  }

  let authInfo;
  try {
    authInfo = await getDescopeClient().validateSession(token);
  } catch {
    res.status(401).json({ error: "Session expired or invalid", success: false });
    return;
  }
  if (!authInfo) {
    res.status(401).json({ error: "Unauthorized", success: false });
    return;
  }

  const claims = authInfo.token as Record<string, unknown>;
  const authUserId = typeof claims.sub === "string" ? claims.sub : "";
  if (!authUserId) {
    res.status(401).json({ error: "Invalid session", success: false });
    return;
  }
  const email = typeof claims.email === "string" ? claims.email : undefined;
  const name = typeof claims.name === "string" ? claims.name : undefined;

  let user;
  try {
    user = await ensureUser({ authUserId, email });
  } catch (error) {
    console.error("User database lookup failed:", error instanceof Error ? error.message : "Database error");
    res.status(503).json({ error: "Database unavailable. Check the backend database connection.", success: false });
    return;
  }

  req.user = { authUserId, userId: user.id, email, name, token: claims };
  next();
}
