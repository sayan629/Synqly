import { CALENDAR_CONNECTION_ID, CALENDAR_CONNECTION_LABEL, getDescopeClient } from "../config/descope.js";
import { getCalendarConnectionRow, upsertCalendarConnection } from "../repositories/connection.repository.js";
import { CalendarConnectionError, calendarIdentityFingerprint, getCalendarAccessToken } from "./token.service.js";

export async function getCalendarConnection(userId: string) {
  const row = await getCalendarConnectionRow(userId);
  return { label: CALENDAR_CONNECTION_LABEL, status: row?.status ?? "disconnected" as const };
}

export async function createCalendarConnectUrl(input: {
  userId: string;
  refreshToken: string;
  redirectUrl: string;
}) {
  if (!process.env.DESCOPE_PROJECT_ID || !CALENDAR_CONNECTION_ID) {
    throw new Error("Google Calendar connection is not configured.");
  }
  const response = await getDescopeClient().outbound.connect(
    CALENDAR_CONNECTION_ID,
    { redirectUrl: input.redirectUrl },
    input.refreshToken,
  );
  if (!response.ok || !response.data?.url) {
    console.warn("Descope calendar connect failed", { code: response.code, errorCode: response.error?.errorCode });
    throw new Error("Could not start Google Calendar connection.");
  }
  await upsertCalendarConnection({ userId: input.userId, status: "pending" });
  return { url: response.data.url };
}

export async function refreshCalendarConnection(input: {
  userId: string;
  authUserId: string;
}) {
  let status: "connected" | "disconnected";
  try {
    await getCalendarAccessToken(input.authUserId);
    status = "connected";
    console.info("Calendar connection verified", { identity: calendarIdentityFingerprint(input.authUserId) });
  } catch (error) {
    if (!(error instanceof CalendarConnectionError) || error.kind !== "not_connected") throw error;
    status = "disconnected";
  }
  const row = await upsertCalendarConnection({ userId: input.userId, status });
  return { label: CALENDAR_CONNECTION_LABEL, status: row.status };
}
