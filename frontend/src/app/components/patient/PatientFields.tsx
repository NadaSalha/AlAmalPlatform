'use client';

import { Activity, FileText, Minus, Phone, Plus, UserRound } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import type { PatientFormData } from '@/app/validation/patient';
import { useI18n } from '@/i18n/I18nProvider';
import { CITY_OPTIONS, prostheticLabel } from '@/lib/labels';
import { Field, FormSection, Input, Select } from '@/components/ui/Field';
import { FileUpload } from '@/components/ui/FileUpload';

/**
 * The patient information fields, shared by registration and editing so the
 * two flows always ask for the same data in the same way.
 */
export function PatientFields({
  form,
  prosthetic,
  medicalReport,
  onMedicalReportChange,
  reportError,
  existingReportUrl,
  reportRequired,
}: {
  form: UseFormReturn<PatientFormData>;
  prosthetic: string[];
  medicalReport: File | null;
  onMedicalReportChange: (f: File | null) => void;
  reportError?: string | null;
  existingReportUrl?: string | null;
  reportRequired: boolean;
}) {
  const { t, fmt } = useI18n();
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = form;
  const err = (msg?: string) => (msg ? t(msg) : undefined);
  const percent = Number(watch('disability_percentage')) || 0;

  const setPercent = (v: number) =>
    setValue('disability_percentage', Math.max(0, Math.min(100, v)), { shouldValidate: true, shouldDirty: true });

  const existingName = existingReportUrl ? decodeURIComponent(existingReportUrl.split('/').pop() || '') : null;

  return (
    <div className="space-y-10">
      <FormSection icon={<UserRound />} title={t('onboarding.sections.personal')} description={t('patient.form.personalWhy')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('fields.fullName')} required error={err(errors.name?.message)} className="sm:col-span-2">
            <Input autoComplete="name" placeholder={t('patient.form.namePlaceholder')} {...register('name')} />
          </Field>
          <Field label={t('fields.age')} required hint={t('patient.form.ageHint')} error={err(errors.age?.message)}>
            <Input type="number" inputMode="numeric" min={5} max={40} {...register('age', { valueAsNumber: true })} />
          </Field>
          <Field label={t('fields.gender')} required error={err(errors.gender?.message)}>
            <Select defaultValue="" {...register('gender')}>
              <option value="" disabled>
                {t('fields.selectGender')}
              </option>
              <option value="MALE">{t('common.gender.male')}</option>
              <option value="FEMALE">{t('common.gender.female')}</option>
            </Select>
          </Field>
          <Field label={t('fields.city')} required error={err(errors.city?.message)} className="sm:col-span-2">
            <Select defaultValue="" {...register('city')}>
              <option value="" disabled>
                {t('fields.selectCity')}
              </option>
              {CITY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {t(`cities.${c.key}`)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </FormSection>

      <FormSection icon={<Activity />} title={t('patient.form.medical')} description={t('patient.form.medicalWhy')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('fields.prostheticType')} required error={err(errors.disability_type?.message)}>
            <Select defaultValue="" {...register('disability_type')}>
              <option value="" disabled>
                {t('fields.selectProsthetic')}
              </option>
              {prosthetic.map((type) => (
                <option key={type} value={type}>
                  {prostheticLabel(t, type)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={t('fields.disabilityPercentage')}
            required
            hint={t('patient.form.percentHint')}
            error={err(errors.disability_percentage?.message)}
          >
            <div className="flex items-stretch gap-2">
              <button
                type="button"
                onClick={() => setPercent(percent - 1)}
                className="flex size-11 shrink-0 items-center justify-center rounded-md border border-line-strong bg-white text-navy-900 hover:bg-navy-50"
                aria-label={t('patient.form.decrease')}
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1">
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  className="tabular text-center"
                  trailingAddon="%"
                  {...register('disability_percentage', { valueAsNumber: true })}
                />
              </div>
              <button
                type="button"
                onClick={() => setPercent(percent + 1)}
                className="flex size-11 shrink-0 items-center justify-center rounded-md border border-line-strong bg-white text-navy-900 hover:bg-navy-50"
                aria-label={t('patient.form.increase')}
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
            <span className="sr-only" aria-live="polite">
              {fmt.percent(percent / 100)}
            </span>
          </Field>
        </div>
      </FormSection>

      <FormSection icon={<FileText />} title={t('patient.form.report')} description={t('patient.form.reportWhy')}>
        <FileUpload
          label={t('fields.medicalReport')}
          required={reportRequired}
          accept="application/pdf,image/*"
          formatsLabel={t('upload.formatsReport')}
          maxSizeMB={5}
          file={medicalReport}
          existingFileName={existingName}
          existingFileUrl={existingReportUrl && /^https?:\/\//.test(existingReportUrl) ? existingReportUrl : null}
          onFileChange={(f) => {
            onMedicalReportChange(f);
            if (f) setValue('medical_reports_url', f, { shouldValidate: true });
            else setValue('medical_reports_url', undefined, { shouldValidate: true });
          }}
          error={err((reportError ?? errors.medical_reports_url?.message) || undefined)}
        />
      </FormSection>

      <FormSection icon={<Phone />} title={t('onboarding.sections.contact')} description={t('patient.form.contactWhy')}>
        <Field label={t('fields.whatsapp')} required hint={t('patient.form.phoneHint')} error={err(errors.Phone?.message)}>
          <Input
            type="tel"
            autoComplete="tel"
            dir="ltr"
            className="rtl:text-right"
            placeholder="+970 59 123 4567"
            {...register('Phone')}
          />
        </Field>
      </FormSection>
    </div>
  );
}
