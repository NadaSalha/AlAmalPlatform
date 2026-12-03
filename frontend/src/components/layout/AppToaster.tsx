"use client";

import { Toaster } from "sonner";
import { useI18n } from "@/i18n/I18nProvider";

/** The single, app-wide toast region (direction-aware, brand-styled). */
export function AppToaster() {
  const { dir } = useI18n();
  return (
    <Toaster
      dir={dir}
      position="top-center"
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "!rounded-lg !border !border-line !bg-white !text-ink !shadow-lg !gap-3 !px-4 !py-3.5",
          title: "!font-semibold !text-navy-900 !text-sm",
          description: "!text-ink-muted !text-[0.8125rem]",
          success: "[&_[data-icon]]:!text-success-700",
          error: "[&_[data-icon]]:!text-danger-700",
          info: "[&_[data-icon]]:!text-info-700",
          closeButton: "!bg-white !border-line",
        },
      }}
    />
  );
}
