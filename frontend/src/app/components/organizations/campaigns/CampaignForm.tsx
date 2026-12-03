'use client';

import { useEffect, useId, useMemo } from 'react';
import { ImagePlus, RefreshCw } from 'lucide-react';
import { useCampaignForm } from '@/app/hooks/useCampaignForm';
import type { CampaignInitialData } from '@/app/hooks/useCampaignForm';
import { CAMPAIGN_STATUSES } from '@/app/validation/campaign';
import { useI18n } from '@/i18n/I18nProvider';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { cn } from '@/lib/cn';

interface CampaignFormProps {
  orgId: number;
  mode: 'create' | 'edit';
  initialData?: CampaignInitialData;
  /** Called after a successful save so the parent can refresh/close. */
  onSuccess?: () => void;
  /** Called when the user cancels (modal mode). */
  onCancel?: () => void;
  /** Called after a successful save when we should navigate to the list. */
  redirectTo?: string;
  /** Render actions inside the form (page mode) — dialogs render their own footer. */
  formId?: string;
  hideActions?: boolean;
  /** Reports submitting state to a parent that renders the actions. */
  onSubmittingChange?: (submitting: boolean) => void;
}

export default function CampaignForm({
  orgId,
  mode,
  initialData,
  onSuccess,
  onCancel,
  redirectTo,
  formId,
  hideActions = false,
  onSubmittingChange,
}: CampaignFormProps) {
  const { t } = useI18n();
  const imageInputId = useId();
  const {
    title,
    description,
    targetAmount,
    startDate,
    endDate,
    status,
    selectedFile,
    existingImageUrl,
    errors,
    globalError,
    submitting,
    setTitle,
    setDescription,
    setTargetAmount,
    setStartDate,
    setEndDate,
    setStatus,
    setSelectedFile,
    setExistingImageUrl,
    validateField,
    clearFieldError,
    setFieldError,
    handleSubmit,
  } = useCampaignForm({ orgId, mode, initialData, onSuccess, redirectTo });

  useEffect(() => onSubmittingChange?.(submitting), [submitting, onSubmittingChange]);

  const imagePreview = useMemo(() => {
    if (selectedFile) return URL.createObjectURL(selectedFile);
    if (existingImageUrl) return existingImageUrl;
    return null;
  }, [selectedFile, existingImageUrl]);

  useEffect(() => {
    return () => {
      if (selectedFile && imagePreview) URL.revokeObjectURL(imagePreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFile]);

  function handleFile(file: File | null) {
    setSelectedFile(file);
    if (file) setExistingImageUrl('');
    setFieldError('image', undefined);
  }

  const err = (msg?: string) => (msg ? t(msg) : undefined);
  const descLength = description.trim().length;

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-6">
      <Field label={t('org.campaigns.fields.title')} required error={err(errors.title)}>
        <Input
          value={title}
          maxLength={100}
          onChange={(e) => {
            setTitle(e.target.value);
            clearFieldError('title');
          }}
          onBlur={() => setFieldError('title', validateField('title'))}
          placeholder={t('org.campaigns.fields.titlePlaceholder')}
        />
      </Field>

      <Field
        label={t('org.campaigns.fields.description')}
        required
        hint={t('org.campaigns.fields.descriptionHint', { count: descLength })}
        error={err(errors.description)}
      >
        <Textarea
          rows={5}
          maxLength={1000}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            clearFieldError('description');
          }}
          onBlur={() => setFieldError('description', validateField('description'))}
          placeholder={t('org.campaigns.fields.descriptionPlaceholder')}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('org.campaigns.fields.target')} required error={err(errors.target_amount)} className="sm:col-span-2">
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            trailingAddon="USD"
            className="tabular"
            value={targetAmount}
            onChange={(e) => {
              setTargetAmount(e.target.value);
              clearFieldError('target_amount');
            }}
            onBlur={() => setFieldError('target_amount', validateField('target_amount'))}
            placeholder="5000"
          />
        </Field>
        <Field label={t('org.campaigns.fields.start')} required error={err(errors.start_date)}>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              clearFieldError('start_date');
            }}
            onBlur={() => setFieldError('start_date', validateField('start_date'))}
          />
        </Field>
        <Field label={t('org.campaigns.fields.end')} required error={err(errors.end_date)}>
          <Input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => {
              setEndDate(e.target.value);
              clearFieldError('end_date');
            }}
            onBlur={() => setFieldError('end_date', validateField('end_date'))}
          />
        </Field>
      </div>

      {mode === 'edit' && (
        <Field label={t('org.campaigns.fields.status')} error={err(errors.status)}>
          <Select value={status} onChange={(e) => setStatus(e.target.value as (typeof CAMPAIGN_STATUSES)[number])}>
            {CAMPAIGN_STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`status.campaign.${s}`)}
              </option>
            ))}
          </Select>
        </Field>
      )}

      {/* Campaign image */}
      <div className="flex flex-col gap-1.5">
        <span id={`${imageInputId}-label`} className="text-sm font-semibold text-navy-900">
          {t('org.campaigns.fields.image')}
          <span aria-hidden="true" className="ms-0.5 text-danger-700">
            *
          </span>
        </span>
        <p className="text-[0.8125rem] text-ink-muted">{t('org.campaigns.fields.imageHint')}</p>
        <div
          className={cn(
            'mt-1 overflow-hidden rounded-md border',
            errors.image ? 'border-danger-600' : 'border-line-strong'
          )}
        >
          {imagePreview ? (
            <div className="relative aspect-[16/9] bg-ivory">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imagePreview} alt={t('org.campaigns.fields.imagePreview')} className="h-full w-full object-cover" />
              <label
                htmlFor={imageInputId}
                className="absolute end-3 bottom-3 inline-flex cursor-pointer items-center gap-2 rounded-md bg-white/95 px-3 py-2 text-sm font-semibold text-navy-900 shadow-md hover:bg-white"
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                {t('upload.replace')}
              </label>
            </div>
          ) : (
            <label
              htmlFor={imageInputId}
              className="flex aspect-[16/7] cursor-pointer flex-col items-center justify-center gap-2 bg-canvas text-center hover:bg-teal-50/50"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-white text-teal-700 shadow-xs ring-1 ring-line">
                <ImagePlus aria-hidden="true" className="size-5" />
              </span>
              <span className="text-sm font-semibold text-teal-700">{t('org.campaigns.fields.chooseImage')}</span>
              <span className="text-xs text-ink-muted">{t('upload.formatsImage')}</span>
            </label>
          )}
        </div>
        <input
          id={imageInputId}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-labelledby={`${imageInputId}-label`}
          aria-invalid={Boolean(errors.image) || undefined}
          onChange={(e) => {
            handleFile(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        {selectedFile && <p className="text-xs text-ink-muted" dir="auto">{selectedFile.name}</p>}
        {errors.image && <p className="text-[0.8125rem] font-medium text-danger-700">{t(errors.image)}</p>}
      </div>

      {globalError && <Alert tone="danger">{t(globalError)}</Alert>}

      {!hideActions && (
        <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button variant="outline" onClick={onCancel} disabled={submitting}>
              {t('common.cancel')}
            </Button>
          )}
          <Button type="submit" loading={submitting} loadingText={t('common.saving')}>
            {mode === 'edit' ? t('common.saveChanges') : t('org.campaigns.create')}
          </Button>
        </div>
      )}
    </form>
  );
}
