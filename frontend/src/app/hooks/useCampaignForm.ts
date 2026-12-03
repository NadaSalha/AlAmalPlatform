"use client";
import { useState } from "react";
import { API_BASE, postForm, putForm } from "@/lib/api";
import { useRouter } from "next/navigation";
import {
  campaignFormSchema,
  CampaignFormValues,
  CampaignField,
  CampaignFieldErrors,
} from "@/app/validation/campaign";

/** Initial data accepted for edit mode (mirrors the campaigns list item). */
export interface CampaignInitialData {
  id: number;
  title?: string;
  description?: string;
  target_amount?: number;
  start_date?: string;
  end_date?: string;
  status?: CampaignFormValues["status"];
  /** Stored image path/URL already attached to this campaign. */
  image?: string;
}

interface UseCampaignFormOptions {
  orgId: number;
  mode: "create" | "edit";
  initialData?: CampaignInitialData;
  /** Called after a successful save so the parent can refresh/close. */
  onSuccess?: () => void;
  /** Called after a successful save when we should navigate to the list. */
  redirectTo?: string;
}

/**
 * Developer-facing log helper (English). Central place for debugging context:
 * step name, payload, error type and message.
 */
const logCampaign = (step: string, context: Record<string, unknown>) => {
  console.error(`[CampaignForm] ${step}`, {
    timestamp: new Date().toISOString(),
    ...context,
  });
};

export function useCampaignForm({
  orgId,
  mode,
  initialData,
  onSuccess,
  redirectTo,
}: UseCampaignFormOptions) {
  const router = useRouter();

  // ---- Field state -------------------------------------------------------
  // `targetAmount` is kept as a string so users can clear the input while
  // typing; it is converted to a number for validation and submission.
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [targetAmount, setTargetAmount] = useState(
    initialData?.target_amount ? String(initialData.target_amount) : ""
  );
  const [startDate, setStartDate] = useState(
    initialData?.start_date?.split("T")[0] ?? ""
  );
  const [endDate, setEndDate] = useState(
    initialData?.end_date?.split("T")[0] ?? ""
  );
  const [status, setStatus] = useState<CampaignFormValues["status"]>(
    initialData?.status ?? "ACTIVE"
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState(
    initialData?.image ?? ""
  );

  // ---- Submission state --------------------------------------------------
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<CampaignFieldErrors>({});
  const [globalError, setGlobalError] = useState<string | null>(null);

  /** Build the typed values object the zod schema validates. */
  const buildValues = (): CampaignFormValues => ({
    title,
    description,
    target_amount: Number(targetAmount),
    start_date: startDate,
    end_date: endDate,
    status,
  });

  /**
   * Run the full schema + the image check.
   * Returns a map of field -> Arabic error message (empty object when valid).
   */
  const runValidation = (): CampaignFieldErrors => {
    const result = campaignFormSchema.safeParse(buildValues());
    const nextErrors: CampaignFieldErrors = {};

    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0] as CampaignField | undefined;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
    }

    // Image is handled outside the schema because it is a File in the form.
    if (!selectedFile && !existingImageUrl) {
      nextErrors.image = "validation.campaign.imageRequired";
    }

    return nextErrors;
  };

  /** Validate a single field (used on onBlur). Returns the field error or undefined. */
  const validateField = (field: CampaignField): string | undefined =>
    runValidation()[field];

  /** Upload the image and return its URL/key, or throw on failure. */
  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE}/api/campaigns/upload`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Failed to upload file (HTTP ${response.status})`);
    }

    const { url, key } = await response.json();
    return (url || key) as string;
  };

  /** Set the error for a single field (used by live onChange to clear errors). */
  const clearFieldError = (field: CampaignField) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  /** Set (or clear, when undefined) the error message for a single field. */
  const setFieldError = (field: CampaignField, message?: string) => {
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  /**
   * Submit handler.
   * ALWAYS calls preventDefault — the form is never natively submitted.
   * Validates every required field; if anything is invalid the network request
   * is never made and inline Arabic errors are rendered under each field.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError(null);

    const validationErrors = runValidation();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      // Developer log: validation blocked the request (English).
      logCampaign("validation blocked submission", {
        mode,
        orgId,
        errors: validationErrors,
        values: buildValues(),
        hasImage: Boolean(selectedFile || existingImageUrl),
      });
      return;
    }

    setSubmitting(true);

    let imageUrl = existingImageUrl;
    try {
      // Upload a newly selected image before saving (create & edit).
      if (selectedFile) {
        imageUrl = await uploadFile(selectedFile);
      }

      // NOTE: `collected_amount` is deliberately NOT sent — it must stay 0 for
      // new campaigns and untouched when editing (the old code reset it to 0
      // on every edit, wiping real donations).
      const payload = {
        title: title.trim(),
        description: description.trim(),
        target_amount: Number(targetAmount),
        start_date: startDate,
        end_date: endDate,
        status,
        org_id: orgId,
        image: imageUrl,
      };

      if (mode === "edit" && initialData?.id) {
        await putForm(`/api/campaigns/${initialData.id}`, payload);
        logCampaign("update succeeded", { campaignId: initialData.id, orgId });
      } else {
        await postForm("/api/campaigns", payload);
        logCampaign("create succeeded", { orgId });
      }

      onSuccess?.();
      if (redirectTo) router.push(redirectTo);
    } catch (err) {
      // Developer log: network/server error (English).
      logCampaign("submit failed", {
        mode,
        orgId,
        name: err instanceof Error ? err.name : null,
        message: err instanceof Error ? err.message : String(err),
        payloadSummary: { title, target_amount: Number(targetAmount) },
      });
      setGlobalError("org.campaigns.saveFailed");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    // values
    title,
    description,
    targetAmount,
    startDate,
    endDate,
    status,
    selectedFile,
    existingImageUrl,
    // state
    errors,
    globalError,
    submitting,
    // actions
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
  };
}
