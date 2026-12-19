import { getRefreshToken } from "@descope/nextjs-sdk/client";
import { apiFetch } from "./api";
import type { ConnectionInfo } from "./types";

export async function fetchCalendarConnection(token: string) {
  const data = await apiFetch<{ connection: ConnectionInfo }>("/api/connections", { token });
  return data.connection;
}

export async function ConnectCalendar(token: string) {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error("Your session has expired. Sign in again.");

  const result = await apiFetch<{ url: string }>("/api/connections/connect", {
    method: "POST",
    token,
    body: { refreshToken },
  });
  window.location.href = result.url;
}

export async function refreshCalendarConnection(token: string) {
  const data = await apiFetch<{ connection: ConnectionInfo }>("/api/connections/refresh-status", {
    method: "POST",
    token,
  });
  return data.connection;
}
