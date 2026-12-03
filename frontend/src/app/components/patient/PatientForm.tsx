'use client';

import { ShieldCheck } from 'lucide-react';
import { usePatientForm } from '@/app/hooks/patient-hook';
import { useI18n } from '@/i18n/I18nProvider';
import { OnboardingCard } from '@/components/layout/OnboardingCard';
import { Button } from '@/components/ui/Button';
import { PatientFields } from './PatientFields';

export default function PatientForm() {
  const { t } = useI18n();
  const { form, onSubmit, prosthetic, medicalReport, setMedicalReport, reportError, submitting } = usePatientForm();

  return (
    <OnboardingCard
      eyebrow={t('patient.form.eyebrow')}
      title={t('patient.form.title')}
      description={t('patient.form.description')}
    >
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <div className="p-6 sm:p-8">
          <PatientFields
            form={form}
            prosthetic={prosthetic}
            medicalReport={medicalReport}
            onMedicalReportChange={setMedicalReport}
            reportError={reportError}
            reportRequired
          />
        </div>
        <div className="flex flex-col gap-4 border-t border-line bg-canvas px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted sm:max-w-sm">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-teal-700" />
            {t('patient.form.privacyNote')}
          </p>
          <Button type="submit" size="lg" loading={submitting} loadingText={t('common.submitting')}>
            {t('patient.form.submit')}
          </Button>
        </div>
      </form>
    </OnboardingCard>
  );
}
