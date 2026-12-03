'use client';

import { ExternalLink } from 'lucide-react';
import type { PatientRequestDetails } from '@/app/hooks/patient-hook';
import { useI18n } from '@/i18n/I18nProvider';
import { cityLabel, genderLabel, prostheticLabel } from '@/lib/labels';
import { isHttpUrl } from '@/lib/api';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { DescriptionList } from '@/components/ui/Card';
import { RequestStatusBadge } from '@/components/ui/Badge';

interface OrderDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestDetails: PatientRequestDetails | null;
}

/** Read-only view of everything the patient submitted. */
export const OrderDetailsDialog = ({ open, onOpenChange, requestDetails: r }: OrderDetailsDialogProps) => {
  const { t, fmt } = useI18n();
  if (!r) return null;
  const reportName = r.medical_reports_url ? decodeURIComponent(r.medical_reports_url.split('/').pop() || '') : '';

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      title={t('patient.details.title', { id: r.id })}
      description={t('patient.details.submittedOn', { date: fmt.dateTime(r.created_at) })}
      size="lg"
      footer={<Button onClick={() => onOpenChange(false)}>{t('common.close')}</Button>}
    >
      <div className="space-y-8">
        <div className="flex items-center justify-between gap-4 rounded-md bg-canvas px-4 py-3">
          <span className="text-sm font-semibold text-navy-900">{t('patient.details.currentStatus')}</span>
          <RequestStatusBadge status={r.status} />
        </div>

        <section>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.1em] text-ink-muted">{t('onboarding.sections.personal')}</h3>
          <DescriptionList
            items={[
              { label: t('fields.fullName'), value: <span dir="auto">{r.name}</span> },
              { label: t('fields.age'), value: fmt.number(r.age) },
              { label: t('fields.gender'), value: genderLabel(t, r.gender) },
              { label: t('fields.city'), value: cityLabel(t, r.city) },
            ]}
          />
        </section>

        <section className="border-t border-line pt-6">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.1em] text-ink-muted">{t('patient.form.medical')}</h3>
          <DescriptionList
            items={[
              { label: t('fields.prostheticType'), value: prostheticLabel(t, r.disability_type) },
              { label: t('fields.disabilityPercentage'), value: fmt.percent((r.disability_percentage || 0) / 100) },
              {
                label: t('fields.medicalReport'),
                full: true,
                value: isHttpUrl(r.medical_reports_url) ? (
                  <a
                    href={r.medical_reports_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 break-all font-semibold text-teal-700 underline underline-offset-4"
                  >
                    {reportName || t('patient.details.openReport')}
                    <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                    <span className="sr-only">({t('common.opensNewTab')})</span>
                  </a>
                ) : (
                  reportName || '—'
                ),
              },
            ]}
          />
        </section>

        <section className="border-t border-line pt-6">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.1em] text-ink-muted">{t('onboarding.sections.contact')}</h3>
          <DescriptionList items={[{ label: t('fields.whatsapp'), value: <span dir="ltr">{r.Phone}</span> }]} />
        </section>
      </div>
    </Dialog>
  );
};
