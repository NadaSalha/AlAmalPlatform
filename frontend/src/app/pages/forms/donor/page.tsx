'use client';

import { Phone, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { donorSchema, DonorFormData } from '@/app/validation/donor';
import { useDonorForm } from '@/app/hooks/donorForm';
import { useI18n } from '@/i18n/I18nProvider';
import { OnboardingCard } from '@/components/layout/OnboardingCard';
import { Field, FormSection, Input, Select } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';

export default function DonorForm() {
  const { t } = useI18n();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DonorFormData>({ resolver: zodResolver(donorSchema) });
  const { loading, error, handleSubmitForm } = useDonorForm();

  return (
    <OnboardingCard
      eyebrow={t('onboarding.donor.eyebrow')}
      title={t('onboarding.donor.title')}
      description={t('onboarding.donor.description')}
    >
      <form noValidate onSubmit={handleSubmit(handleSubmitForm)}>
        <div className="space-y-10 p-6 sm:p-8">
          <FormSection icon={<UserRound />} title={t('onboarding.sections.personal')} description={t('onboarding.donor.personalWhy')}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('fields.fullName')} required error={errors.name && t(errors.name.message ?? '')} className="sm:col-span-2">
                <Input autoComplete="name" {...register('name')} />
              </Field>
              <Field label={t('fields.gender')} required error={errors.gender && t(errors.gender.message ?? '')}>
                <Select defaultValue="" {...register('gender')}>
                  <option value="" disabled>
                    {t('fields.selectGender')}
                  </option>
                  <option value="MALE">{t('common.gender.male')}</option>
                  <option value="FEMALE">{t('common.gender.female')}</option>
                </Select>
              </Field>
              <Field label={t('fields.country')} required error={errors.country && t(errors.country.message ?? '')}>
                <Input autoComplete="country-name" {...register('country')} />
              </Field>
            </div>
          </FormSection>

          <FormSection icon={<Phone />} title={t('onboarding.sections.contact')} description={t('onboarding.donor.contactWhy')}>
            <Field
              label={t('fields.phone')}
              required
              hint={t('onboarding.donor.phoneHint')}
              error={errors.phone && t(errors.phone.message ?? '')}
            >
              <Input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                dir="ltr"
                className="rtl:text-right"
                placeholder="970591234567"
                {...register('phone')}
              />
            </Field>
          </FormSection>

          {error && <Alert tone={error.color === 'red' ? 'danger' : 'success'}>{t(error.message)}</Alert>}
        </div>
        <div className="flex flex-col-reverse gap-3 border-t border-line bg-canvas px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="text-xs text-ink-muted">{t('onboarding.requiredNote')}</p>
          <Button type="submit" size="lg" loading={loading} loadingText={t('common.submitting')}>
            {t('onboarding.donor.submit')}
          </Button>
        </div>
      </form>
    </OnboardingCard>
  );
}
