import { useState } from 'react';
import { useRouter } from 'next/navigation';
import sendOTP from '../utils/otp';
import { loginSchema, otpSchema } from '../validation/otp';
import { postLoginPath } from '@/lib/session';

/**
 * `message` is a translation key (or a raw server message, which `t()`
 * passes through unchanged). It is translated at render time so switching
 * language updates any visible message.
 */
interface ErrorState {
  message: string;
  color: 'red' | 'green';
}

type StepType = 'email' | 'verify';

export const useOTP = (
  email: string,
  code: string[],
  setStep: React.Dispatch<React.SetStateAction<StepType>>,
  inputsRef: React.RefObject<(HTMLInputElement | null)[]>,
  setError: React.Dispatch<React.SetStateAction<ErrorState | null>>
) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    setError(null);
    const validation = loginSchema.safeParse({ email });
    if (!validation.success) {
      setError({ message: validation.error.issues[0].message, color: 'red' });
      return;
    }
    setLoading(true);
    try {
      const { status, data } = await sendOTP(email);

      if (status !== 200) {
        setError({
          message: data.message || 'auth.errors.server',
          color: 'red',
        });
      } else {
        setStep('verify');
        setTimeout(() => inputsRef.current[0]?.focus(), 300);
        setError({ message: 'auth.codeSent', color: 'green' });
      }
    } catch {
      setError({ message: 'auth.errors.network', color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    try {
      setLoading(true);
      setError(null);
      const { status } = await sendOTP(email);
      if (status !== 200) {
        setError({ message: 'auth.errors.resendFailed', color: 'red' });
      } else {
        setError({ message: 'auth.codeResent', color: 'green' });
      }
    } catch {
      setError({ message: 'auth.errors.network', color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    const otp = code.join('');
    const validation = otpSchema.safeParse({ code: otp });
    if (!validation.success) {
      setError({ message: validation.error.issues[0].message, color: 'red' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: email, code: otp }),
        credentials: 'include',
      });

      const data = await res.json();
      if (res.status !== 200) {
        setError({ message: 'auth.errors.invalidCode', color: 'red' });
        return;
      }

      localStorage.setItem('id', data.id?.toString() || '');
      localStorage.setItem('role', data.role || '');
      localStorage.setItem('username', data.username || '');
      localStorage.setItem('status', data.status || '');

      if (data.role === 'ORGANIZATION') {
        const orgRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/organizations/by-user/${data.id}`
        );
        if (orgRes.ok) {
          const org = await orgRes.json();
          if (org?.id) localStorage.setItem('orgId', org.id.toString());
        }
      }

      const userIdString = localStorage.getItem('id');
      if (userIdString && !localStorage.getItem('donorId')) {
        const userId = Number(userIdString);
        const donorRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/donor/by-user/${userId}`,
          { credentials: 'include' }
        );

        if (donorRes.ok) {
          const donorData = await donorRes.json();
          if (donorData.donorId) {
            localStorage.setItem('donorId', donorData.donorId.toString());
          }
        }
      }

      if (data.status === 'SUSPENDED') {
        setError({ message: 'auth.errors.suspended', color: 'red' });
        return;
      }

      const next = postLoginPath(data.status, data.role);
      setError({ message: 'auth.signedIn', color: 'green' });
      if (next) router.push(next);
    } catch (err) {
      console.error(err);
      setError({ message: 'auth.errors.network', color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  return { loading, handleSendOTP, handleVerify, resendOTP };
};
