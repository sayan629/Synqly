import { descopeMcpAuthRouter, DescopeMcpProvider } from "@descope/mcp-express";
import type { Express } from "express";
import { listUpcomingMeetingsTools } from "./calendar-tools.js";

export function mountMcpServer(app: Express) {
  const wellKnown = process.env.DESCOPE_MCP_SERVER_WELL_KNOWN_URL?.trim();
  if (!wellKnown) {
    console.warn("DESCOPE_MCP_SERVER_WELL_KNOWN_URL is not set; MCP is disabled.");
    return;
  }

  try {
    const configuredUrl = process.env.SERVER_URL?.trim();
    const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
    const serverUrl = configuredUrl || (vercelHost ? `https://${vercelHost}` : "");
    if (!serverUrl) throw new Error("SERVER_URL is required.");

    const parsed = new URL(serverUrl);
    if (parsed.protocol !== "https:" &&
        !(parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname))) {
      throw new Error("SERVER_URL must use HTTPS outside localhost.");
    }

    const provider = new DescopeMcpProvider({
      serverUrl: parsed.origin,
      descopeMcpServerWellKnownUrl: wellKnown,
      projectId: process.env.DESCOPE_PROJECT_ID,
    });

    app.use(descopeMcpAuthRouter((server) => {
      listUpcomingMeetingsTools(server);
    }, provider));

    app.get("/mcp", (_req, res) => {
      res.status(405).set("Allow", "POST").send("Method not allowed");
    });
    console.log("MCP endpoint:", `${parsed.origin}/mcp`);
  } catch (error) {
    // Keep unrelated API routes available if MCP configuration is invalid.
    console.error("MCP initialization failed. Check SERVER_URL and DESCOPE_MCP_SERVER_WELL_KNOWN_URL.",
      error instanceof Error ? error.name : "Unknown error");
    const unavailable = (_req: import("express").Request, res: import("express").Response) => {
      res.status(503).json({ error: "MCP configuration is unavailable. Check server logs." });
    };
    app.use("/mcp", unavailable);
    app.use("/.well-known/oauth-authorization-server", unavailable);
    app.use("/.well-known/oauth-protected-resource", unavailable);
  }
}
