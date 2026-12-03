"use client";

import { AlertTriangle, CheckCircle2, Info, OctagonAlert, RefreshCw } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";
import { Button } from "./Button";

/* ---------------------------------------------------------------------------
 * Alert — inline contextual message
 * ------------------------------------------------------------------------ */
type AlertTone = "info" | "success" | "warning" | "danger";
const ALERT: Record<AlertTone, { box: string; icon: React.ElementType }> = {
  info: { box: "border-info-700/20 bg-info-50 text-info-700", icon: Info },
  success: { box: "border-success-700/20 bg-success-50 text-success-700", icon: CheckCircle2 },
  warning: { box: "border-warning-700/25 bg-warning-50 text-warning-700", icon: AlertTriangle },
  danger: { box: "border-danger-700/20 bg-danger-50 text-danger-700", icon: OctagonAlert },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
  action,
}: {
  tone?: AlertTone;
  title?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  const { box, icon: Icon } = ALERT[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-md border px-4 py-3 text-sm", box, className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-[1.125rem] shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn("leading-relaxed", title ? "mt-0.5 opacity-90" : "")}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Empty / error / success states
 * ------------------------------------------------------------------------ */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  compact = false,
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex flex-col items-center text-center", compact ? "px-4 py-8" : "px-6 py-14", className)}>
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "mb-4 flex items-center justify-center rounded-full bg-ivory text-navy-700 [&>svg]:size-5",
            compact ? "size-10" : "size-12"
          )}
        >
          {icon}
        </span>
      )}
      <p className="text-base font-bold text-navy-900">{title}</p>
      {description && <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
  className,
  compact,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div role="alert" className={className}>
      <EmptyState
        compact={compact}
        icon={<AlertTriangle className="text-danger-700" />}
        title={title ?? t("states.errorTitle")}
        description={description ?? t("states.errorDescription")}
        action={
          onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry} leadingIcon={<RefreshCw className="size-4" aria-hidden="true" />}>
              {t("common.retry")}
            </Button>
          )
        }
      />
    </div>
  );
}

export function SuccessState({
  title,
  description,
  action,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-success-50 text-success-700 ring-8 ring-success-50/50">
        <CheckCircle2 className="size-7" aria-hidden="true" />
      </span>
      <p className="text-lg font-bold text-navy-900">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Skeleton
 * ------------------------------------------------------------------------ */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block animate-pulse rounded bg-navy-100/70", className)} />;
}

/* ---------------------------------------------------------------------------
 * ProgressBar — accessible funding / completion indicator
 * ------------------------------------------------------------------------ */
export function ProgressBar({
  value,
  label,
  valueText,
  size = "md",
  tone = "teal",
  className,
}: {
  /** 0–100 */
  value: number;
  label: string;
  valueText?: string;
  size?: "sm" | "md";
  tone?: "teal" | "navy";
  className?: string;
}) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      aria-valuetext={valueText}
      className={cn("w-full overflow-hidden rounded-full bg-navy-100", size === "sm" ? "h-1.5" : "h-2", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          tone === "teal" ? "bg-teal-600" : "bg-navy-700"
        )}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * MetricGroup — one structured container of key figures (avoids repeated
 * identical cards). Values are always real data supplied by the caller.
 * ------------------------------------------------------------------------ */
export interface Metric {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  emphasis?: boolean;
}

export function MetricGroup({
  metrics,
  loading,
  className,
  columns,
}: {
  metrics: Metric[];
  loading?: boolean;
  className?: string;
  columns?: 2 | 3 | 4 | 5;
}) {
  const cols = columns ?? (metrics.length as 2 | 3 | 4 | 5);
  const grid =
    cols === 2
      ? "sm:grid-cols-2"
      : cols === 3
        ? "sm:grid-cols-3"
        : cols === 4
          ? "sm:grid-cols-2 lg:grid-cols-4"
          : "lg:grid-cols-5";
  return (
    <dl
      className={cn(
        "grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-line shadow-xs gap-px",
        // While the grid has two columns, an odd last metric spans the full
        // row so no empty grey cell is left behind.
        cols === 5 || cols === 4
          ? "max-lg:[&>div:last-child:nth-child(odd)]:col-span-2"
          : "max-sm:[&>div:last-child:nth-child(odd)]:col-span-2",
        grid,
        className
      )}
    >
      {metrics.map((m, i) => (
        <div key={i} className={cn("flex min-w-0 flex-col gap-2 px-4 py-4 sm:px-5", m.emphasis ? "bg-navy-900" : "bg-white")}>
          <dt
            className={cn(
              "flex items-center gap-2 text-xs font-semibold",
              m.emphasis ? "text-navy-100" : "text-ink-muted"
            )}
          >
            {m.icon && (
              <span aria-hidden="true" className={cn("[&>svg]:size-4", m.emphasis ? "text-teal-400" : "text-teal-700")}>
                {m.icon}
              </span>
            )}
            {m.label}
          </dt>
          <dd
            className={cn(
              "tabular break-words text-xl font-bold tracking-tight sm:text-2xl",
              m.emphasis ? "text-white" : "text-navy-900"
            )}
          >
            {loading ? <Skeleton className="h-7 w-16" /> : m.value}
          </dd>
          {m.hint && (
            <dd className={cn("text-xs", m.emphasis ? "text-navy-200" : "text-ink-muted")}>{m.hint}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}
