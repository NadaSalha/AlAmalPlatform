import { useState } from 'react';
import { DonorFormData, donorSchema } from '@/app/validation/donor';
import { useRouter } from 'next/navigation';

/** `message` is a translation key or a raw server message. */
interface ErrorState {
  message: string;
  color: 'red' | 'green';
}

export const useDonorForm = () => {
  const [error, setError] = useState<ErrorState | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmitForm = async (data: DonorFormData) => {
    setLoading(true);
    setError(null);

    const validation = donorSchema.safeParse(data);
    if (!validation.success) {
      setError({ message: validation.error.issues[0].message, color: 'red' });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/donor/form`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setError({ message: result.error || 'common.genericError', color: 'red' });
      } else {
        setError({ message: 'onboarding.donor.success', color: 'green' });
        // The login flow stores status as its own key; keep both in sync.
        localStorage.setItem('status', 'ACTIVE');
        const userString = localStorage.getItem('user');
        if (userString) {
          const userData = JSON.parse(userString);
          userData.status = 'ACTIVE';
          localStorage.setItem('user', JSON.stringify(userData));
        }

        await new Promise((resolve) => setTimeout(resolve, 500));
        router.push('/pages/dashboards/donor');
      }
    } catch {
      setError({ message: 'auth.errors.network', color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, setError, handleSubmitForm };
};
