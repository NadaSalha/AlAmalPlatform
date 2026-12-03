"use client";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { postForm, API_BASE } from "@/lib/api";
import type { Address, Organization } from "@/types/organization";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/I18nProvider";

/** Field-level errors hold translation keys. */
export type OrganizationFieldErrors = Partial<
  Record<"name" | "type" | "phone" | "registrationCertificate" | "professionalLicense", string>
>;

const AddressSchema = z
  .object({
    city: z.string().optional(),
    state: z.string().optional(),
    street: z.string().optional(),
  })
  .passthrough();

const FormSchema = z.object({
  name: z.string().trim().min(1, "validation.organization.nameRequired"),
  type: z.string().min(1, "validation.organization.typeRequired"),
  phone: z
    .string()
    .min(8, "validation.organization.phoneMin")
    .regex(/^[+0-9\s-]+$/, "validation.organization.phoneFormat"),
  address: AddressSchema,
});

function isAllowedFile(file: File) {
  const mime = (file.type || "").toLowerCase();
  if (mime.startsWith("image/")) return true;
  if (mime === "application/pdf") return true;
  if (mime === "application/msword") return true;
  if (mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return true;

  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || name.endsWith(".doc") || name.endsWith(".docx")) return true;
  if (name.match(/\.(png|jpg|jpeg|gif|bmp|webp|svg|tiff|ico)$/)) return true;
  return false;
}

export default function useOrganizationForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState<string | "">("");
  const [address, setAddress] = useState<Address>({});
  const [registrationCertificate, setRegistrationCertificate] = useState<File | null>(null);
  const [professionalLicense, setProfessionalLicense] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  /** Form-level error (translation key). */
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<OrganizationFieldErrors>({});
  const [success, setSuccess] = useState<Organization | null>(null);

  async function uploadFile(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE}/api/organizations/upload`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error((await response.text()) || "Failed to upload file");
    }

    const { url, key } = await response.json();
    return (url || key) as string;
  }

  function validate(): OrganizationFieldErrors {
    const next: OrganizationFieldErrors = {};
    const validated = FormSchema.safeParse({ name, type, phone, address });
    if (!validated.success) {
      for (const issue of validated.error.issues) {
        const field = issue.path[0] as keyof OrganizationFieldErrors;
        if (field && !next[field]) next[field] = issue.message;
      }
    }
    if (!registrationCertificate) next.registrationCertificate = "validation.organization.documentRequired";
    else if (!isAllowedFile(registrationCertificate)) next.registrationCertificate = "validation.organization.documentType";
    if (!professionalLicense) next.professionalLicense = "validation.organization.documentRequired";
    else if (!isAllowedFile(professionalLicense)) next.professionalLicense = "validation.organization.documentType";
    return next;
  }

  function clearFieldError(field: keyof OrganizationFieldErrors) {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) {
      setError("validation.fixErrors");
      return;
    }

    setSubmitting(true);
    try {
      const registrationUrl = await uploadFile(registrationCertificate as File);
      const licenseUrl = await uploadFile(professionalLicense as File);

      const payload = {
        name,
        phone,
        user_id: localStorage.getItem("id"),
        type,
        address,
        registrationCertificate: registrationUrl,
        professionalLicense: licenseUrl,
      };

      const created = await postForm<Organization>("/api/organizations", payload);

      setSuccess(created);
      if (created?.id) {
        localStorage.setItem("orgId", created.id.toString());
        localStorage.setItem("status", "ACTIVE");
        router.push(`/pages/dashboards/organization`);
      }
      setName("");
      setPhone("");
      setType("");
      setAddress({});
      setRegistrationCertificate(null);
      setProfessionalLicense(null);
      localStorage.removeItem("organizationDraft");
    } catch {
      setError("onboarding.organization.failed");
    } finally {
      setSubmitting(false);
    }
  }

  function saveDraftLocally() {
    const draft = { name, phone, type, address };
    localStorage.setItem("organizationDraft", JSON.stringify(draft));
    toast.success(t("onboarding.organization.draftSaved"), {
      description: t("onboarding.organization.draftNote"),
    });
  }

  useEffect(() => {
    const draft = localStorage.getItem("organizationDraft");
    if (draft) {
      try {
        const data = JSON.parse(draft);
        setName(data.name || "");
        setPhone(data.phone || "");
        setType(data.type || "");
        setAddress(data.address || {});
      } catch {
        localStorage.removeItem("organizationDraft");
      }
    }
  }, []);

  return {
    name,
    phone,
    type,
    address,
    registrationCertificate,
    professionalLicense,
    submitting,
    error,
    fieldErrors,
    success,
    saveDraftLocally,
    clearFieldError,

    setName,
    setPhone,
    setType,
    setAddress,
    setRegistrationCertificate,
    setProfessionalLicense,

    onSubmit,
  };
}
