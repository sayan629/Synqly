import DescopeClient from "@descope/node-sdk";

let client: ReturnType<typeof DescopeClient> | undefined;

export function getDescopeClient() {
  const projectId = process.env.DESCOPE_PROJECT_ID?.trim();
  if (!projectId) {
    throw new Error("DESCOPE_PROJECT_ID is not configured.");
  }
  client ??= DescopeClient({
    projectId,
    managementKey: process.env.DESCOPE_MANAGEMENT_KEY,
  });
  return client;
}

export const CALENDAR_CONNECTION_ID = process.env.DESCOPE_CALENDAR_CONNECTION_ID ?? "google-calendar";
export const CALENDAR_CONNECTION_LABEL = "Google Calendar";
