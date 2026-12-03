'use client';

import { useState } from 'react';
import { Check, Clock3, ExternalLink, FileText, LifeBuoy, PencilLine, X } from 'lucide-react';
import EditPatientForm from '@/app/components/patient/EditPatientForm';
import { OrderDetailsDialog } from '@/app/components/patient/OrderDetailsDialog';
import { usePatientDashboard, type PatientRequestDetails } from '@/app/hooks/patient-hook';
import { useI18n } from '@/i18n/I18nProvider';
import { TopNavShell } from '@/components/layout/PortalShell';
import { Card, CardBody, CardHeader, DescriptionList } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RequestStatusBadge } from '@/components/ui/Badge';
import { Alert, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { cityLabel, genderLabel, prostheticLabel } from '@/lib/labels';
import { isHttpUrl } from '@/lib/api';
import { cn } from '@/lib/cn';

const FLOW = ['PENDING', 'INPROGRESS', 'ASSIGNED', 'COMPLETED'] as const;

function RequestTimeline({ status }: { status: PatientRequestDetails['status'] }) {
  const { t } = useI18n();
  const rejected = status === 'REJECTED';
  // A rejected request stopped at the review stage.
  const current = rejected ? 1 : FLOW.indexOf(status as (typeof FLOW)[number]);

  return (
    <ol className="grid gap-0 md:grid-cols-4" aria-label={t('patient.dashboard.timelineLabel')}>
      {FLOW.map((step, i) => {
        const done = i < current || (!rejected && status === 'COMPLETED' && i === current);
        const isCurrent = i === current && !(status === 'COMPLETED');
        const isRejected = rejected && i === current;
        return (
          <li
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            className="relative flex gap-4 pb-8 last:pb-0 md:flex-col md:gap-3 md:pb-0 md:pe-4"
          >
            {/* connector */}
            {i < FLOW.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute start-[15px] top-9 bottom-1 w-0.5 md:start-10 md:end-0 md:top-[15px] md:bottom-auto md:h-0.5 md:w-auto',
                  i < current ? 'bg-teal-600' : 'bg-line-strong'
                )}
              />
            )}
            <span
              className={cn(
                'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-4 ring-white',
                isRejected
                  ? 'bg-danger-700 text-white'
                  : done
                    ? 'bg-teal-700 text-white'
                    : isCurrent
                      ? 'bg-navy-900 text-white'
                      : 'border-2 border-line-strong bg-white text-ink-muted'
              )}
            >
              {isRejected ? (
                <X aria-hidden="true" className="size-4" />
              ) : done ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                i + 1
              )}
            </span>
            <div className="min-w-0">
              <p className={cn('text-sm font-bold', isCurrent || isRejected ? 'text-navy-900' : done ? 'text-navy-900' : 'text-ink-muted')}>
                {isRejected ? t('status.request.REJECTED.label') : t(`patient.timeline.${step}.title`)}
                {(isCurrent || isRejected) && <span className="sr-only"> — {t('patient.timeline.current')}</span>}
              </p>
              <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink-muted">
                {isRejected ? t('status.request.REJECTED.short') : t(`patient.timeline.${step}.body`)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function PatientDashboard() {
  const { t, fmt } = useI18n();
  const [openDetails, setOpenDetails] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const { requestDetails: r, loading, error, loadDetails } = usePatientDashboard();

  const canEdit = r?.status === 'PENDING' || r?.status === 'REJECTED';
  const updatedLater =
    r && new Date(r.updated_at).getTime() - new Date(r.created_at).getTime() > 60_000;

  return (
    <TopNavShell userName={r?.name || t('portal.patient')} userSubtitle={t('portal.patientRole')}>
      {loading && !r ? (
        <div className="space-y-6" aria-busy="true">
          <span className="sr-only" role="status">
            {t('common.loading')}
          </span>
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-56 w-full rounded-lg" />
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        </div>
      ) : error ? (
        <Card>
          <ErrorState onRetry={loadDetails} />
        </Card>
      ) : r ? (
        <div className="space-y-6">
          <header className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">{t('patient.dashboard.eyebrow')}</p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-[1.75rem]" dir="auto">
                {t('patient.dashboard.welcome', { name: r.name.split(' ')[0] })}
              </h1>
              <p className="mt-1.5 max-w-2xl text-[0.9375rem] text-ink-muted">{t(`status.request.${r.status}.patient`)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setOpenDetails(true)} leadingIcon={<FileText className="size-4" aria-hidden="true" />}>
                {t('patient.dashboard.viewRequest')}
              </Button>
              {canEdit && (
                <Button onClick={() => setOpenEdit(true)} leadingIcon={<PencilLine className="size-4" aria-hidden="true" />}>
                  {t('patient.dashboard.editRequest')}
                </Button>
              )}
            </div>
          </header>

          {r.status === 'REJECTED' && (
            <Alert tone="warning" title={t('patient.dashboard.rejectedTitle')}>
              {t('patient.dashboard.rejectedBody')}
            </Alert>
          )}

          <Card as="section" aria-labelledby="request-status-title">
            <CardHeader
              id="request-status-title"
              title={t('patient.dashboard.requestTitle', { id: r.id })}
              description={t('patient.details.submittedOn', { date: fmt.date(r.created_at, 'long') })}
              actions={<RequestStatusBadge status={r.status} />}
            />
            <CardBody className="py-7">
              <RequestTimeline status={r.status} />
            </CardBody>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Card as="section" aria-labelledby="medical-title">
              <CardHeader id="medical-title" title={t('patient.form.medical')} />
              <CardBody>
                <DescriptionList
                  items={[
                    { label: t('fields.prostheticType'), value: prostheticLabel(t, r.disability_type) },
                    { label: t('fields.disabilityPercentage'), value: fmt.percent((r.disability_percentage || 0) / 100) },
                    { label: t('fields.age'), value: fmt.number(r.age) },
                    { label: t('fields.gender'), value: genderLabel(t, r.gender) },
                    { label: t('fields.city'), value: cityLabel(t, r.city) },
                    { label: t('fields.whatsapp'), value: <span dir="ltr">{r.Phone}</span> },
                    {
                      label: t('fields.medicalReport'),
                      full: true,
                      value: isHttpUrl(r.medical_reports_url) ? (
                        <a
                          href={r.medical_reports_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-teal-700 underline underline-offset-4"
                        >
                          {t('patient.details.openReport')}
                          <ExternalLink aria-hidden="true" className="size-3.5" />
                          <span className="sr-only">({t('common.opensNewTab')})</span>
                        </a>
                      ) : (
                        t('patient.dashboard.reportOnFile')
                      ),
                    },
                  ]}
                />
              </CardBody>
            </Card>

            <div className="space-y-6">
              <Card as="section" aria-labelledby="updates-title">
                <CardHeader id="updates-title" title={t('patient.dashboard.updates')} />
                <CardBody>
                  <ol className="space-y-5">
                    {updatedLater && (
                      <li className="flex gap-3">
                        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                          <Clock3 aria-hidden="true" className="size-3.5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-navy-900">
                            {t('patient.dashboard.updateStatus', { status: t(`status.request.${r.status}.label`) })}
                          </p>
                          <p className="text-xs text-ink-muted">{fmt.dateTime(r.updated_at)}</p>
                        </div>
                      </li>
                    )}
                    <li className="flex gap-3">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-navy-50 text-navy-700">
                        <FileText aria-hidden="true" className="size-3.5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-navy-900">{t('patient.dashboard.updateSubmitted')}</p>
                        <p className="text-xs text-ink-muted">{fmt.dateTime(r.created_at)}</p>
                      </div>
                    </li>
                  </ol>
                </CardBody>
              </Card>

              <Card as="section" aria-labelledby="support-title" className="overflow-hidden">
                <CardBody className="bg-ivory/60">
                  <div className="flex items-start gap-3">
                    <LifeBuoy aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-teal-700" />
                    <div>
                      <h2 id="support-title" className="font-bold text-navy-900">
                        {t('patient.dashboard.nextTitle')}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t(`status.request.${r.status}.next`)}</p>
                      {canEdit && (
                        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{t('patient.dashboard.editNote')}</p>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>

          <OrderDetailsDialog open={openDetails} onOpenChange={setOpenDetails} requestDetails={r} />
          <EditPatientForm open={openEdit} onOpenChange={setOpenEdit} requestDetails={r} onSaved={loadDetails} />
        </div>
      ) : null}
    </TopNavShell>
  );
}
