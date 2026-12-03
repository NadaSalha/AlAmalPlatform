"use client";

import { useEffect, useMemo } from "react";
import { Building2, FileText, MapPin } from "lucide-react";
import useOrganizationForm from "@/app/hooks/organization-hook";
import type { Address } from "@/types/organization";
import { useI18n } from "@/i18n/I18nProvider";
import { ORGANIZATION_TYPES } from "@/lib/labels";
import { OnboardingCard } from "@/components/layout/OnboardingCard";
import { Field, FormSection, Input, Select } from "@/components/ui/Field";
import { FileUpload } from "@/components/ui/FileUpload";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";

const DOC_ACCEPT = ".pdf,.doc,.docx,image/*";

function usePreview(file: File | null) {
  const url = useMemo(() => (file && file.type?.startsWith("image/") ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);
  return url;
}

export default function OrganizationForm() {
  const { t } = useI18n();
  const {
    name,
    phone,
    type,
    address,
    registrationCertificate,
    professionalLicense,
    submitting,
    error,
    fieldErrors,
    saveDraftLocally,
    clearFieldError,
    setName,
    setPhone,
    setType,
    setAddress,
    setRegistrationCertificate,
    setProfessionalLicense,
    onSubmit,
  } = useOrganizationForm();

  const registrationPreview = usePreview(registrationCertificate);
  const licensePreview = usePreview(professionalLicense);
  const fe = (k: keyof typeof fieldErrors) => (fieldErrors[k] ? t(fieldErrors[k] as string) : undefined);

  return (
    <OnboardingCard
      eyebrow={t("onboarding.organization.eyebrow")}
      title={t("onboarding.organization.title")}
      description={t("onboarding.organization.description")}
    >
      <form noValidate onSubmit={onSubmit}>
        <div className="space-y-10 p-6 sm:p-8">
          <FormSection icon={<Building2 />} title={t("onboarding.organization.basics")} description={t("onboarding.organization.basicsWhy")}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("fields.organizationName")} required error={fe("name")} className="sm:col-span-2">
                <Input
                  value={name}
                  autoComplete="organization"
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError("name");
                  }}
                />
              </Field>
              <Field label={t("fields.organizationType")} required error={fe("type")}>
                <Select
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    clearFieldError("type");
                  }}
                >
                  <option value="">{t("fields.selectType")}</option>
                  {ORGANIZATION_TYPES.map((v) => (
                    <option key={v} value={v}>
                      {t(`organizationTypes.${v}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t("fields.organizationPhone")} required error={fe("phone")}>
                <Input
                  type="tel"
                  autoComplete="tel"
                  dir="ltr"
                  className="rtl:text-right"
                  placeholder="+970 8 123 4567"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError("phone");
                  }}
                />
              </Field>
            </div>
          </FormSection>

          <FormSection icon={<MapPin />} title={t("onboarding.organization.address")} description={t("onboarding.organization.addressWhy")}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("fields.city")} optionalLabel={t("common.optional")}>
                <Input
                  autoComplete="address-level2"
                  value={address.city || ""}
                  onChange={(e) => setAddress((a: Address) => ({ ...a, city: e.target.value }))}
                />
              </Field>
              <Field label={t("fields.governorate")} optionalLabel={t("common.optional")}>
                <Input
                  autoComplete="address-level1"
                  value={address.state || ""}
                  onChange={(e) => setAddress((a: Address) => ({ ...a, state: e.target.value }))}
                />
              </Field>
              <Field label={t("fields.street")} optionalLabel={t("common.optional")} className="sm:col-span-2">
                <Input
                  autoComplete="street-address"
                  value={address.street || ""}
                  onChange={(e) => setAddress((a: Address) => ({ ...a, street: e.target.value }))}
                />
              </Field>
            </div>
          </FormSection>

          <FormSection icon={<FileText />} title={t("onboarding.organization.documents")} description={t("onboarding.organization.documentsWhy")}>
            <div className="grid gap-6 sm:grid-cols-2">
              <FileUpload
                label={t("fields.registrationCertificate")}
                required
                accept={DOC_ACCEPT}
                formatsLabel={t("upload.formatsDocs")}
                file={registrationCertificate}
                preview={registrationPreview}
                onFileChange={(f) => {
                  setRegistrationCertificate(f);
                  clearFieldError("registrationCertificate");
                }}
                error={fe("registrationCertificate")}
              />
              <FileUpload
                label={t("fields.professionalLicense")}
                required
                accept={DOC_ACCEPT}
                formatsLabel={t("upload.formatsDocs")}
                file={professionalLicense}
                preview={licensePreview}
                onFileChange={(f) => {
                  setProfessionalLicense(f);
                  clearFieldError("professionalLicense");
                }}
                error={fe("professionalLicense")}
              />
            </div>
          </FormSection>

          {error && <Alert tone="danger">{t(error)}</Alert>}
        </div>

        <div className="flex flex-col gap-3 border-t border-line bg-canvas px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="text-xs text-ink-muted">{t("onboarding.organization.reviewNote")}</p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant="outline" size="lg" onClick={saveDraftLocally} disabled={submitting}>
              {t("onboarding.organization.saveDraft")}
            </Button>
            <Button type="submit" size="lg" loading={submitting} loadingText={t("common.submitting")}>
              {t("onboarding.organization.submit")}
            </Button>
          </div>
        </div>
      </form>
    </OnboardingCard>
  );
}
