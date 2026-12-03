"use client";

import { createContext, forwardRef, useContext, useId } from "react";
import { ChevronDown, CircleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

/* ---------------------------------------------------------------------------
 * Field: label + control + hint + error, wired for assistive technology.
 * Controls rendered inside a <Field> automatically receive `id`,
 * `aria-describedby`, `aria-invalid` and `aria-required`.
 * ------------------------------------------------------------------------ */
interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}
const FieldContext = createContext<FieldContextValue | null>(null);

export interface FieldProps {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  /** Text shown after the label for optional fields, e.g. "(optional)". */
  optionalLabel?: React.ReactNode;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function Field({
  label,
  hint,
  error,
  required = false,
  optionalLabel,
  id: providedId,
  className,
  children,
}: FieldProps) {
  const autoId = useId();
  const id = providedId ?? `f${autoId.replace(/:/g, "")}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), required }}>
      <div className={cn("flex flex-col gap-1.5", className)}>
        <label htmlFor={id} className="text-sm font-semibold text-navy-900">
          {label}
          {required && (
            <span aria-hidden="true" className="ms-0.5 text-danger-700">
              *
            </span>
          )}
          {!required && optionalLabel && (
            <span className="ms-1.5 text-xs font-medium text-ink-muted">{optionalLabel}</span>
          )}
        </label>
        {children}
        {hint && !error && (
          <p id={hintId} className="text-[0.8125rem] leading-snug text-ink-muted">
            {hint}
          </p>
        )}
        {error && (
          <p
            id={errorId}
            className="flex items-start gap-1.5 text-[0.8125rem] font-medium leading-snug text-danger-700"
          >
            <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </FieldContext.Provider>
  );
}

function useFieldProps<T extends { id?: string; "aria-describedby"?: string; "aria-invalid"?: unknown; "aria-required"?: unknown }>(
  props: T
) {
  const ctx = useContext(FieldContext);
  if (!ctx) return { invalid: props["aria-invalid"] === true || props["aria-invalid"] === "true", fieldProps: {} };
  return {
    invalid: ctx.invalid,
    fieldProps: {
      id: props.id ?? ctx.id,
      "aria-describedby": props["aria-describedby"] ?? ctx.describedBy,
      "aria-invalid": ctx.invalid || undefined,
      "aria-required": ctx.required || undefined,
    },
  };
}

export const controlBase =
  "block w-full rounded-md border bg-white text-[0.9375rem] text-ink shadow-xs " +
  "placeholder:text-ink-subtle transition-[border-color,box-shadow] duration-150 " +
  "focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-muted " +
  "read-only:bg-canvas";

export function controlState(invalid: boolean) {
  return invalid
    ? "border-danger-600 focus:border-danger-600 focus:ring-danger-600/15"
    : "border-line-strong hover:border-navy-200 focus:border-teal-600 focus:ring-teal-600/15";
}

/* ---------------------------------------------------------------------------
 * Input
 * ------------------------------------------------------------------------ */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
  trailingAddon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, leadingIcon, trailingAddon, ...props },
  ref
) {
  const { invalid, fieldProps } = useFieldProps(props);
  const input = (
    <input
      ref={ref}
      {...props}
      {...fieldProps}
      className={cn(
        controlBase,
        controlState(invalid),
        "h-11 px-3.5",
        leadingIcon ? "ps-10" : "",
        trailingAddon ? "pe-14" : "",
        className
      )}
    />
  );
  if (!leadingIcon && !trailingAddon) return input;
  return (
    <div className="relative">
      {leadingIcon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-ink-subtle [&>svg]:size-[1.125rem]"
        >
          {leadingIcon}
        </span>
      )}
      {input}
      {trailingAddon && (
        <span className="pointer-events-none absolute inset-y-0 end-3.5 flex items-center text-sm font-semibold text-ink-muted">
          {trailingAddon}
        </span>
      )}
    </div>
  );
});

/* ---------------------------------------------------------------------------
 * Textarea
 * ------------------------------------------------------------------------ */
export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, rows = 4, ...props }, ref) {
    const { invalid, fieldProps } = useFieldProps(props);
    return (
      <textarea
        ref={ref}
        rows={rows}
        {...props}
        {...fieldProps}
        className={cn(controlBase, controlState(invalid), "min-h-24 px-3.5 py-2.5 leading-relaxed", className)}
      />
    );
  }
);

/* ---------------------------------------------------------------------------
 * Select — native element for full keyboard, screen-reader and mobile support
 * ------------------------------------------------------------------------ */
export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    const { invalid, fieldProps } = useFieldProps(props);
    return (
      <div className="relative">
        <select
          ref={ref}
          {...props}
          {...fieldProps}
          className={cn(
            controlBase,
            controlState(invalid),
            "h-11 appearance-none ps-3.5 pe-10",
            className
          )}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
        />
      </div>
    );
  }
);

/* ---------------------------------------------------------------------------
 * Form section: groups related fields with a heading and a short rationale
 * ------------------------------------------------------------------------ */
export function FormSection({
  title,
  description,
  icon,
  children,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("min-w-0 border-0 p-0", className)}>
      <legend className="contents">
        <span className="flex items-center gap-2.5">
          {icon && (
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-md bg-teal-50 text-teal-700 [&>svg]:size-4"
            >
              {icon}
            </span>
          )}
          <span className="type-h3">{title}</span>
        </span>
      </legend>
      {description && <p className="mt-1.5 text-sm text-ink-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </fieldset>
  );
}
