import { useCallback, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { PatientFormData, patientSchema } from '../validation/patient';
import { API_BASE, postForm, putForm } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Patient } from '@/types/patient';
import { useI18n } from '@/i18n/I18nProvider';
import { PROSTHETIC_TYPES, prostheticLabel } from '@/lib/labels';

/** Prosthetic types from the API (falls back to the known enum list). */
function useProstheticTypes() {
  const [types, setTypes] = useState<string[]>([...PROSTHETIC_TYPES]);
  useEffect(() => {
    fetch(`${API_BASE}/api/patient/prosthetic`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.prostheticTypes) && data.prostheticTypes.length) setTypes(data.prostheticTypes);
      })
      .catch(() => {
        /* keep fallback list */
      });
  }, []);
  return types;
}

function uploadPatientFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return fetch(`${API_BASE}/api/patient/upload-patient-files`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });
}

/* ---------------------------------------------------------------------------
 * Registration
 * ------------------------------------------------------------------------ */
export function usePatientForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [medicalReport, setMedicalReport] = useState<File | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const prosthetic = useProstheticTypes();

  const form = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues: { disability_percentage: undefined },
  });

  const onSubmit = (data: PatientFormData) => {
    if (!medicalReport) {
      setReportError('validation.patient.reportRequired');
      toast.error(t('validation.patient.reportRequired'));
      return;
    }
    setSubmitting(true);
    uploadPatientFile(medicalReport)
      .then((res) => {
        const fileUrl = res.url || res.key;
        const payload = { ...data, medical_reports_url: fileUrl };
        return postForm<Patient>(`/api/patient/register`, payload);
      })
      .then(() => {
        toast.success(t('patient.toast.submitted'), { description: t('patient.toast.submittedBody') });
        localStorage.setItem('status', 'ACTIVE');
        router.push('/pages/dashboards/patient');
        form.reset();
        setMedicalReport(null);
      })
      .catch((err) => {
        console.error(err);
        toast.error(t('patient.toast.submitFailed'));
      })
      .finally(() => setSubmitting(false));
  };

  return {
    form,
    onSubmit,
    prosthetic,
    medicalReport,
    setMedicalReport: (f: File | null) => {
      setMedicalReport(f);
      if (f) setReportError(null);
    },
    reportError,
    submitting,
  };
}

/* ---------------------------------------------------------------------------
 * Dashboard data
 * ------------------------------------------------------------------------ */
export interface PatientRequestDetails {
  id: number;
  name: string;
  status: 'PENDING' | 'INPROGRESS' | 'ASSIGNED' | 'COMPLETED' | 'REJECTED';
  created_at: Date;
  updated_at: Date;
  disability_type:
    | 'RIGHT_ARM'
    | 'LEFT_ARM'
    | 'RIGHT_LEG'
    | 'LEFT_LEG'
    | 'RIGHT_HAND'
    | 'LEFT_HAND'
    | 'RIGHT_FOOT'
    | 'LEFT_FOOT';
  gender: 'MALE' | 'FEMALE';
  age: number;
  city: string;
  medical_reports_url: string;
  Phone: string;
  disability_percentage: number;
}

export function usePatientDashboard({ redirectIfMissing = true }: { redirectIfMissing?: boolean } = {}) {
  const { t } = useI18n();
  const [requestDetails, setRequestDetails] = useState<PatientRequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const router = useRouter();

  const loadDetails = useCallback(() => {
    setLoading(true);
    setError(false);
    return fetch(`${API_BASE}/api/patient/requestDetails`, { credentials: 'include' })
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          router.push('/pages/auth/login');
          return null;
        }
        return res.json();
      })
      .then((body) => {
        if (body) setRequestDetails(body.data ?? null);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  // No request on file yet → registration form (original behaviour).
  useEffect(() => {
    if (redirectIfMissing && !loading && !error && !requestDetails) {
      router.push(`/pages/forms/patient`);
    }
  }, [loading, error, requestDetails, router, redirectIfMissing]);

  const translateDisability = (type: string) => prostheticLabel(t, type);

  return { requestDetails, translateDisability, loadDetails, loading, error };
}

/* ---------------------------------------------------------------------------
 * Edit
 * ------------------------------------------------------------------------ */
export function useUpdatePatientForm({ onSaved }: { onSaved?: () => void } = {}) {
  const { t } = useI18n();
  const [medicalReport, setMedicalReport] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const prosthetic = useProstheticTypes();

  const form = useForm<PatientFormData>({ resolver: zodResolver(patientSchema) });

  const onSubmit = (data: PatientFormData) => {
    setSubmitting(true);
    const handleUpdate = (fileUrl?: string) => {
      const payload = {
        ...data,
        disability_percentage: data.disability_percentage,
        medical_reports_url: fileUrl,
      };

      putForm<Patient>(`/api/patient/requestDetails`, payload)
        .then(() => {
          toast.success(t('patient.toast.updated'), { description: t('patient.toast.updatedBody') });
          setMedicalReport(null);
          onSaved?.();
        })
        .catch((err) => {
          console.error(err);
          toast.error(t('patient.toast.updateFailed'));
        })
        .finally(() => setSubmitting(false));
    };

    if (medicalReport) {
      uploadPatientFile(medicalReport)
        .then((res) => handleUpdate(res.url || res.key))
        .catch((err) => {
          console.error(err);
          toast.error(t('patient.toast.uploadFailed'));
          setSubmitting(false);
        });
    } else {
      handleUpdate();
    }
  };

  return { form, onSubmit, prosthetic, medicalReport, setMedicalReport, submitting };
}
