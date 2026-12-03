import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { postLoginPath } from '@/lib/session';

interface ErrorState {
  message: string;
  color: 'red' | 'green';
}

/**
 * Verifies a `?token=` magic link (if present) and routes the user on.
 * Returns nothing; progress is surfaced through `setError` (translation keys
 * or raw server messages).
 */
export const useMagicLink = (
  setError: React.Dispatch<React.SetStateAction<ErrorState | null>>,
  onDone?: () => void
) => {
  const router = useRouter();

  useEffect(() => {
    const urlToken = new URLSearchParams(window.location.search).get('token');
    if (!urlToken) return;

    const verifyMagicLink = async (token: string) => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/otp/magic-link`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token }),
            credentials: 'include',
          }
        );

        const data = await res.json();

        if (res.status !== 200) {
          setError({
            message: data.message || 'auth.errors.linkInvalid',
            color: 'red',
          });
          onDone?.();
          return;
        }

        localStorage.setItem('id', data.id?.toString() || '');
        localStorage.setItem('role', data.role || '');
        localStorage.setItem('username', data.username || '');
        localStorage.setItem('status', data.status || '');

        if (data.role === 'ORGANIZATION' && data.id) {
          try {
            const orgRes = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/api/organizations/by-user/${data.id}`
            );
            if (orgRes.ok) {
              const org = await orgRes.json();
              if (org?.id) localStorage.setItem('orgId', org.id.toString());
            }
          } catch {
            /* the organization layout recovers the id later */
          }
        }

        if (data.status === 'SUSPENDED') {
          setError({ message: 'auth.errors.suspended', color: 'red' });
          onDone?.();
          return;
        }

        const next = postLoginPath(data.status, data.role);
        setError({ message: 'auth.signedIn', color: 'green' });
        if (next) router.push(next);
      } catch (err) {
        console.error(err);
        setError({ message: 'auth.errors.network', color: 'red' });
        onDone?.();
      }
    };

    verifyMagicLink(urlToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, setError]);
};
