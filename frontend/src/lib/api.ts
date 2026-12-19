// Production requests use the shared Vercel domain and its /api rewrite.
export const API_URL = process.env.NODE_ENV === "production"
  ? ""
  : process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_URI ?? "http://localhost:4000";

export async function apiFetch<T>(
  path: string,
  options: { method?: string; token?: string | null; body?: unknown } = {},
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const res = await fetch(`${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}
