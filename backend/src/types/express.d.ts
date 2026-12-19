import type { AuthContext } from "../middleware/requireSession.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthContext;
    }
  }
}

export {};