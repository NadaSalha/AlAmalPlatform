"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "teal" | "navy";

const TONES: Record<BadgeTone, { box: string; dot: string }> = {
  neutral: { box: "bg-navy-50 text-ink-muted ring-line-strong", dot: "bg-ink-subtle" },
  info: { box: "bg-info-50 text-info-700 ring-info-700/20", dot: "bg-info-700" },
  success: { box: "bg-success-50 text-success-700 ring-success-700/20", dot: "bg-success-600" },
  warning: { box: "bg-warning-50 text-warning-700 ring-warning-700/25", dot: "bg-warning-500" },
  danger: { box: "bg-danger-50 text-danger-700 ring-danger-700/20", dot: "bg-danger-600" },
  teal: { box: "bg-teal-50 text-teal-800 ring-teal-700/20", dot: "bg-teal-600" },
  navy: { box: "bg-navy-900 text-white ring-navy-900", dot: "bg-teal-400" },
};

export function Badge({
  tone = "neutral",
  dot = false,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        TONES[tone].box,
        className
      )}
    >
      {dot && <span aria-hidden="true" className={cn("size-1.5 rounded-full", TONES[tone].dot)} />}
      {children}
    </span>
  );
}

export const REQUEST_STATUS_TONE: Record<string, BadgeTone> = {
  PENDING: "warning",
  INPROGRESS: "info",
  ASSIGNED: "teal",
  COMPLETED: "success",
  REJECTED: "danger",
};

export const CAMPAIGN_STATUS_TONE: Record<string, BadgeTone> = {
  ACTIVE: "success",
  COMPLETED: "info",
  CANCELED: "neutral",
};

export function RequestStatusBadge({ status, className }: { status: string; className?: string }) {
  const { t } = useI18n();
  return (
    <Badge tone={REQUEST_STATUS_TONE[status] ?? "neutral"} dot className={className}>
      {t(`status.request.${status}.label`)}
    </Badge>
  );
}

export function CampaignStatusBadge({ status, className }: { status: string; className?: string }) {
  const { t } = useI18n();
  return (
    <Badge tone={CAMPAIGN_STATUS_TONE[status] ?? "neutral"} dot className={className}>
      {t(`status.campaign.${status}`)}
    </Badge>
  );
}
