import { API_BASE } from "./api";

/** Keys written to localStorage by the OTP / magic-link login flow. */
const SESSION_KEYS = ["id", "role", "username", "status", "orgId", "donorId"] as const;

export type StoredRole = "PATIENT" | "ORGANIZATION" | "DONOR";

export interface StoredSession {
  id: string | null;
  role: StoredRole | null;
  username: string | null;
  status: string | null;
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Read the client-side session hints (the JWT itself lives in an httpOnly cookie). */
export function getStoredSession(): StoredSession {
  const role = (read("role") || "").toUpperCase();
  return {
    id: read("id") || null,
    role: role === "PATIENT" || role === "ORGANIZATION" || role === "DONOR" ? role : null,
    username: read("username") || null,
    status: read("status") || null,
  };
}

/** Registration form for a role (note: the organization route is plural). */
export function formPathFor(role: string): string {
  const r = role.toLowerCase();
  return `/pages/forms/${r === "organization" ? "organizations" : r}`;
}

/**
 * Where to send a user after OTP / magic-link verification.
 * Mirrors the original flow: no role → choose role; pending → registration
 * form; active → dashboard.
 */
export function postLoginPath(status?: string | null, role?: string | null): string | null {
  if (status === "PENDING" && !role) return "/pages/auth/choose-role";
  if (status === "PENDING" && role) return formPathFor(role);
  if (status === "ACTIVE") return `/pages/dashboards/${role?.toLowerCase() || ""}`;
  return null;
}

/** Dashboard path for an active user, or null when onboarding isn't finished. */
export function dashboardPathFor(session: StoredSession): string | null {
  if (!session.id || !session.role) return null;
  return postLoginPath(session.status, session.role);
}

/**
 * Sign out: clear the client hints and ask the API to clear the JWT cookie.
 * The network call is best-effort — local state is always cleared.
 */
export async function logout(): Promise<void> {
  for (const key of SESSION_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
  try {
    await fetch(`${API_BASE}/api/logout`, { method: "POST", credentials: "include" });
  } catch {
    /* offline — cookie will expire on its own */
  }
}
