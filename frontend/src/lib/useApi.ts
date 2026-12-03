"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getJSON } from "./api";

export interface ApiState<T> {
  data: T | undefined;
  error: Error | undefined;
  loading: boolean;
  /** Re-fetch, keeping current data visible while loading. */
  reload: () => void;
}

/**
 * Minimal data-fetching hook for GET endpoints.
 * Pass `null` as the path to skip fetching (e.g. until an id is known).
 */
export function useApi<T>(path: string | null): ApiState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<Error | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(Boolean(path));
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!path) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(undefined);
    getJSON<T>(path)
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e : new Error(String(e)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [path, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { data, error, loading, reload };
}

/**
 * Send the user to sign in when an authenticated request is rejected
 * (expired or missing session cookie).
 */
export function useRedirectOnUnauthorized(...errors: Array<Error | undefined>) {
  const router = useRouter();
  const unauthorized = errors.some((e) => {
    const status = (e as { status?: number } | undefined)?.status;
    return status === 401 || status === 403;
  });
  useEffect(() => {
    if (unauthorized) router.replace("/pages/auth/login");
  }, [unauthorized, router]);
}
