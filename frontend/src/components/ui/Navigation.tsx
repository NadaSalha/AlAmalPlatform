"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";

/* ---------------------------------------------------------------------------
 * Tabs — WAI-ARIA tabs pattern with direction-aware arrow keys
 * ------------------------------------------------------------------------ */
export interface TabItem<V extends string> {
  value: V;
  label: React.ReactNode;
  count?: number;
}

export function Tabs<V extends string>({
  items,
  value,
  onChange,
  label,
  idBase,
  className,
}: {
  items: TabItem<V>[];
  value: V;
  onChange: (value: V) => void;
  label: string;
  /** Shared id prefix so <TabPanel> can reference tabs. */
  idBase: string;
  className?: string;
}) {
  const { dir, fmt } = useI18n();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const next = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const prev = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    let target = -1;
    if (e.key === next) target = (index + 1) % items.length;
    else if (e.key === prev) target = (index - 1 + items.length) % items.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = items.length - 1;
    if (target < 0) return;
    e.preventDefault();
    refs.current[target]?.focus();
    onChange(items[target].value);
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("hide-scrollbar flex gap-1 overflow-x-auto border-b border-line", className)}
    >
      {items.map((item, i) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`${idBase}-tab-${item.value}`}
            aria-selected={selected}
            aria-controls={`${idBase}-panel-${item.value}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "-mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors",
              selected
                ? "border-teal-600 text-navy-900"
                : "border-transparent text-ink-muted hover:border-line-strong hover:text-navy-900"
            )}
          >
            {item.label}
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "tabular rounded-full px-2 py-px text-xs",
                  selected ? "bg-teal-50 text-teal-800" : "bg-navy-50 text-ink-muted"
                )}
              >
                {fmt.number(item.count)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({
  idBase,
  value,
  children,
  className,
}: {
  idBase: string;
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="tabpanel"
      id={`${idBase}-panel-${value}`}
      aria-labelledby={`${idBase}-tab-${value}`}
      tabIndex={0}
      className={cn("focus-visible:outline-offset-4", className)}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Segmented control — compact filter switch (radio group semantics)
 * ------------------------------------------------------------------------ */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Array<{ value: V; label: React.ReactNode }>;
  value: V;
  onChange: (v: V) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex rounded-md border border-line-strong bg-white p-0.5 shadow-xs", className)}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-9 rounded-[5px] px-3 text-sm font-semibold transition-colors",
              active ? "bg-navy-900 text-white" : "text-ink-muted hover:bg-navy-50 hover:text-navy-900"
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Breadcrumbs
 * ------------------------------------------------------------------------ */
export function Breadcrumbs({ items }: { items: Array<{ label: React.ReactNode; href?: string }> }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t("common.breadcrumb")}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="rounded-sm hover:text-navy-900 hover:underline underline-offset-4">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn(last && "font-semibold text-navy-900")}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight aria-hidden="true" className="flip-rtl size-3.5 text-ink-subtle" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------------------------------------------------------------------
 * PageHeader — consistent title area for portal pages
 * ------------------------------------------------------------------------ */
export function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
  eyebrow,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: Array<{ label: React.ReactNode; href?: string }>;
  eyebrow?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {breadcrumbs && (
          <div className="mb-3">
            <Breadcrumbs items={breadcrumbs} />
          </div>
        )}
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[0.9375rem] text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/* ---------------------------------------------------------------------------
 * Menu — disclosure menu with keyboard support (used for profile menus)
 * ------------------------------------------------------------------------ */
export interface MenuItem {
  label: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  onSelect?: () => void;
  tone?: "default" | "danger";
}

export function Menu({
  trigger,
  triggerLabel,
  items,
  header,
  align = "end",
  triggerClassName,
}: {
  trigger: React.ReactNode;
  triggerLabel: string;
  items: MenuItem[];
  header?: React.ReactNode;
  align?: "start" | "end";
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    const timer = window.setTimeout(() => itemRefs.current[0]?.focus(), 10);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.clearTimeout(timer);
    };
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    const nodes = itemRefs.current.filter(Boolean) as HTMLElement[];
    const idx = nodes.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      nodes[(idx + 1) % nodes.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      nodes[(idx - 1 + nodes.length) % nodes.length]?.focus();
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  const itemClass = (tone?: string) =>
    cn(
      "flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-start text-sm font-medium focus:outline-none",
      tone === "danger"
        ? "text-danger-700 hover:bg-danger-50 focus:bg-danger-50"
        : "text-navy-900 hover:bg-navy-50 focus:bg-navy-50"
    );

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerLabel}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={triggerLabel}
          onKeyDown={onMenuKey}
          className={cn(
            "absolute top-full z-50 mt-2 w-60 animate-enter rounded-lg border border-line bg-white p-1.5 shadow-lg",
            align === "end" ? "end-0" : "start-0"
          )}
        >
          {header && <div className="border-b border-line px-3 pt-1.5 pb-2.5 mb-1">{header}</div>}
          {items.map((item, i) =>
            item.href ? (
              <Link
                key={i}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                role="menuitem"
                tabIndex={-1}
                href={item.href}
                onClick={() => close(false)}
                className={itemClass(item.tone)}
              >
                {item.icon && <span aria-hidden="true" className="[&>svg]:size-4 text-ink-muted">{item.icon}</span>}
                {item.label}
              </Link>
            ) : (
              <button
                key={i}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                role="menuitem"
                tabIndex={-1}
                type="button"
                onClick={() => {
                  close(false);
                  item.onSelect?.();
                }}
                className={itemClass(item.tone)}
              >
                {item.icon && <span aria-hidden="true" className="[&>svg]:size-4">{item.icon}</span>}
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
