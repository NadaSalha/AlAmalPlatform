/**
 * Backend base URL.
 *
 * Historically some modules read `NEXT_PUBLIC_API_BASE` while others read
 * `NEXT_PUBLIC_API_URL`; only the latter is defined in `.env`, so anything
 * using `API_BASE` silently fell back to localhost in production. Both names
 * are now honoured (API_BASE first for backwards compatibility).
 */
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

/** Error carrying the HTTP status so callers can branch on it. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  let msg = `Request failed (${res.status})`;
  try {
    const data = await res.json();
    if (data?.message) msg = data.message;
    else if (typeof data?.error === "string") msg = data.error;
  } catch {
    /* non-JSON body */
  }
  return new ApiError(msg, res.status);
}

export async function getJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as T;
}

export async function postForm<T>(path: string, data: object): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    credentials: "include",
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as unknown as T;
}

export async function putForm<T>(path: string, data: object): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    credentials: "include",
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as unknown as T;
}

export async function deleteRequest(path: string): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw await toApiError(res);
}

/** Only render links for values that are real absolute URLs. */
export function isHttpUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}
