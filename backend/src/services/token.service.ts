import { createHash } from "node:crypto";
import { CALENDAR_CONNECTION_ID, getDescopeClient } from "../config/descope.js";

// Correlate dashboard and MCP identities without logging tokens or raw user IDs.
export function calendarIdentityFingerprint(authUserId: string) {
  return createHash("sha256").update(authUserId).digest("hex").slice(0, 12);
}

export class CalendarConnectionError extends Error {
  constructor(
    public readonly kind: "not_connected" | "configuration" | "provider",
    message: string,
  ) {
    super(message);
    this.name = "CalendarConnectionError";
  }
}

export async function getCalendarAccessToken(authUserId: string): Promise<string> {
  if (!process.env.DESCOPE_PROJECT_ID || !CALENDAR_CONNECTION_ID || !process.env.DESCOPE_MANAGEMENT_KEY) {
    throw new CalendarConnectionError("configuration", "Google Calendar connection is not configured on the server.");
  }
  if (!authUserId) {
    throw new CalendarConnectionError("configuration", "Authenticated user ID is missing.");
  }

  let response;
  try {
    response = await getDescopeClient().management.outboundApplication.fetchToken(
      CALENDAR_CONNECTION_ID,
      authUserId,
    );
  } catch {
    throw new CalendarConnectionError("provider", "Could not contact Descope to retrieve Google Calendar access.");
  }

  if (!response.ok) {
    // Avoid logging tokens or the full SDK response.
    console.warn("Descope calendar token fetch failed", {
      code: response.code,
      errorCode: response.error?.errorCode,
      connectionId: CALENDAR_CONNECTION_ID,
      identity: calendarIdentityFingerprint(authUserId),
    });
    if (response.code === 404) {
      throw new CalendarConnectionError("not_connected", "No Google Calendar connection exists for this Descope user. Connect it in the dashboard using the same Descope account as the MCP client.");
    }
    throw new CalendarConnectionError("provider", "Descope could not retrieve Google Calendar access. Check server configuration and connection permissions.");
  }

  const accessToken = response.data?.accessToken;
  if (!accessToken) {
    throw new CalendarConnectionError("not_connected", "Google Calendar access is unavailable. Reconnect it in the dashboard.");
  }
  return accessToken;
}
