
import cors from "cors";
import express from "express";

import { connectionRouter } from "./routes/connection.routes.js";
import { agentRoutes } from "./routes/agent.routes.js";
import { mountMcpServer } from "./mcp/mount.js";

const app = express();

const appOrigin = process.env.APP_URL ?? "http://localhost:3000";

app.use(
  cors({
    origin: appOrigin,
    credentials: true,
  }),
);

app.use(express.json());


app.use("/api/connections", connectionRouter);
app.use("/api/agent", agentRoutes);

mountMcpServer(app);

export default app;

