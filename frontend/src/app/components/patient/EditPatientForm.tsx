'use client';

import { useEffect } from 'react';
import { PatientRequestDetails, useUpdatePatientForm } from '@/app/hooks/patient-hook';
import { useI18n } from '@/i18n/I18nProvider';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { PatientFields } from './PatientFields';

interface EditPatientFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestDetails: PatientRequestDetails | null;
  /** Called after a successful save (e.g. to reload dashboard data). */
  onSaved?: () => void;
}

export default function EditPatientForm({ open, onOpenChange, requestDetails, onSaved }: EditPatientFormProps) {
  const { t } = useI18n();
  const { form, onSubmit, prosthetic, medicalReport, setMedicalReport, submitting } = useUpdatePatientForm({
    onSaved: () => {
      onOpenChange(false);
      onSaved?.();
    },
  });

  // Pre-fill with the current request each time the dialog opens.
  useEffect(() => {
    if (open && requestDetails) {
      form.reset({
        name: requestDetails.name || '',
        age: requestDetails.age,
        city: requestDetails.city || '',
        gender: requestDetails.gender,
        Phone: requestDetails.Phone || '',
        disability_percentage: requestDetails.disability_percentage,
        disability_type: requestDetails.disability_type,
      });
      setMedicalReport(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, requestDetails]);

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      title={t('patient.edit.title')}
      description={t('patient.edit.description')}
      size="lg"
      dismissible={!submitting}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="edit-patient-form" loading={submitting} loadingText={t('common.saving')}>
            {t('patient.edit.save')}
          </Button>
        </>
      }
    >
      <form id="edit-patient-form" noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <PatientFields
          form={form}
          prosthetic={prosthetic}
          medicalReport={medicalReport}
          onMedicalReportChange={setMedicalReport}
          existingReportUrl={requestDetails?.medical_reports_url}
          reportRequired={false}
        />
      </form>
    </Dialog>
  );
}
