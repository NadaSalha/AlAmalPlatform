"use client";

import { useId, useState } from "react";
import { FileText, ImageIcon, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";

export interface FileUploadProps {
  label: React.ReactNode;
  /** Short explanation of why the document is needed. */
  description?: React.ReactNode;
  accept?: string;
  /** Human-readable list of accepted formats, e.g. "PDF, JPG or PNG". */
  formatsLabel?: string;
  maxSizeMB?: number;
  file: File | null;
  /** Name of a file already stored on the server (edit flows). */
  existingFileName?: string | null;
  existingFileUrl?: string | null;
  onFileChange: (file: File | null) => void;
  error?: React.ReactNode;
  required?: boolean;
  preview?: string | null;
  id?: string;
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Accessible upload control.
 * The native file input stays in the tab order (visually hidden), so keyboard
 * and screen-reader users get the platform's own file picker. Drag-and-drop
 * is an enhancement on top.
 */
export function FileUpload({
  label,
  description,
  accept,
  formatsLabel,
  maxSizeMB,
  file,
  existingFileName,
  existingFileUrl,
  onFileChange,
  error,
  required,
  preview,
  id: providedId,
}: FileUploadProps) {
  const { t } = useI18n();
  const autoId = useId();
  const id = providedId ?? `u${autoId.replace(/:/g, "")}`;
  const [dragging, setDragging] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const describedBy = [error || sizeError ? `${id}-error` : null, `${id}-hint`].filter(Boolean).join(" ");

  const accept1 = (f: File | null) => {
    if (f && maxSizeMB && f.size > maxSizeMB * 1024 * 1024) {
      setSizeError(t("upload.tooLarge", { size: maxSizeMB }));
      return;
    }
    setSizeError(null);
    onFileChange(f);
  };

  const shownError = sizeError ?? error;
  const isImage = file?.type?.startsWith("image/");

  return (
    <div className="flex flex-col gap-1.5">
      <span id={`${id}-label`} className="text-sm font-semibold text-navy-900">
        {label}
        {required && (
          <span aria-hidden="true" className="ms-0.5 text-danger-700">
            *
          </span>
        )}
      </span>
      {description && <p className="text-[0.8125rem] text-ink-muted">{description}</p>}

      {file ? (
        <div
          className={cn(
            "flex items-center gap-3 rounded-md border bg-white p-3",
            shownError ? "border-danger-600" : "border-line-strong"
          )}
        >
          {preview && isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-12 shrink-0 rounded object-cover" />
          ) : (
            <span className="flex size-12 shrink-0 items-center justify-center rounded bg-teal-50 text-teal-700">
              {isImage ? <ImageIcon className="size-5" aria-hidden="true" /> : <FileText className="size-5" aria-hidden="true" />}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-navy-900" dir="auto">
              {file.name}
            </p>
            <p className="text-xs text-ink-muted">{formatSize(file.size)}</p>
          </div>
          <label
            htmlFor={id}
            className="cursor-pointer rounded-md px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
          >
            {t("upload.replace")}
          </label>
          <button
            type="button"
            onClick={() => accept1(null)}
            className="flex size-9 items-center justify-center rounded-md text-ink-muted hover:bg-navy-50 hover:text-danger-700"
            aria-label={t("upload.remove", { name: file.name })}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) accept1(dropped);
          }}
          className={cn(
            "group flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed px-4 py-7 text-center transition-colors",
            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-600",
            dragging
              ? "border-teal-600 bg-teal-50"
              : shownError
                ? "border-danger-600 bg-danger-50/40"
                : "border-line-strong bg-canvas hover:border-teal-600 hover:bg-teal-50/50"
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-white text-teal-700 shadow-xs ring-1 ring-line">
            <UploadCloud className="size-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-navy-900">
            <span className="text-teal-700 underline-offset-2 group-hover:underline">{t("upload.choose")}</span>{" "}
            {t("upload.orDrag")}
          </span>
          {existingFileName && (
            <span className="text-xs text-ink-muted" dir="auto">
              {t("upload.current")}{" "}
              {existingFileUrl ? (
                <a
                  href={existingFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-teal-700 underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {existingFileName}
                </a>
              ) : (
                <span className="font-semibold">{existingFileName}</span>
              )}
            </span>
          )}
        </label>
      )}

      <input
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        aria-invalid={Boolean(shownError) || undefined}
        aria-required={required || undefined}
        onChange={(e) => {
          accept1(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />

      <p id={`${id}-hint`} className="text-[0.8125rem] text-ink-muted">
        {formatsLabel}
        {maxSizeMB ? ` · ${t("upload.maxSize", { size: maxSizeMB })}` : ""}
      </p>
      {shownError && (
        <p id={`${id}-error`} className="text-[0.8125rem] font-medium text-danger-700">
          {shownError}
        </p>
      )}
    </div>
  );
}
