import { INTL_LOCALE, type Locale } from "./config";
import en from "./messages/en";
import ar from "./messages/ar";

const DICTIONARIES: Record<Locale, unknown> = { en, ar };

export type TranslationValues = Record<string, string | number>;
export type TFunction = (key: string, values?: TranslationValues) => string;

function lookup(dict: unknown, key: string): unknown {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (node && typeof node === "object" && part in (node as object)) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return node;
}

/** Returns true when `key` resolves to a string in the given locale. */
export function hasTranslation(locale: Locale, key: string): boolean {
  return typeof lookup(DICTIONARIES[locale], key) === "string";
}

/**
 * Build a translator for a locale.
 *
 * Resolution order: active locale → English → the key itself. Falling back to
 * the raw key means server-provided messages (e.g. an API `message` string)
 * can be passed straight through `t()` and are shown verbatim.
 *
 * Interpolation uses `{name}` placeholders.
 */
export function createTranslator(locale: Locale): TFunction {
  const dict = DICTIONARIES[locale];
  return (key, values) => {
    if (!key) return "";
    let value = lookup(dict, key);
    if (typeof value !== "string") value = lookup(DICTIONARIES.en, key);
    let text = typeof value === "string" ? value : key;
    if (values) {
      text = text.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in values ? String(values[name]) : match
      );
    }
    return text;
  };
}

/** Locale-aware formatting helpers (numbers, currency, dates). */
export function createFormatters(locale: Locale) {
  const tag = INTL_LOCALE[locale];

  const toDate = (value: string | number | Date | null | undefined) => {
    if (value === null || value === undefined || value === "") return null;
    const d = value instanceof Date ? value : new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  return {
    number(value: number | null | undefined, options?: Intl.NumberFormatOptions) {
      const n = Number(value ?? 0);
      return new Intl.NumberFormat(tag, options).format(Number.isFinite(n) ? n : 0);
    },
    /**
     * Whole-dollar USD by default (campaign goals/donations are integers).
     * Arabic: Intl's "‏1,500 US$" is reordered by the bidi algorithm into
     * "$US 1,500", so amounts are rendered as an LTR-isolated "$1,500".
     */
    currency(value: number | null | undefined, options?: Intl.NumberFormatOptions) {
      const n = Number(value ?? 0);
      const safe = Number.isFinite(n) ? n : 0;
      const opts: Intl.NumberFormatOptions = {
        maximumFractionDigits: Number.isInteger(safe) ? 0 : 2,
        minimumFractionDigits: 0,
        ...options,
      };
      if (locale === "ar") {
        const digits = new Intl.NumberFormat(tag, opts).format(Math.abs(safe));
        return `⁦${safe < 0 ? "-" : ""}$${digits}⁩`;
      }
      return new Intl.NumberFormat(tag, { style: "currency", currency: "USD", ...opts }).format(safe);
    },
    /** Compact currency for large metric displays ($12.4K / 12.4 ألف دولار). */
    compactCurrency(value: number | null | undefined) {
      const n = Number(value ?? 0);
      const safe = Number.isFinite(n) ? n : 0;
      const compact = safe >= 10000;
      if (locale === "ar") {
        const num = new Intl.NumberFormat(tag, {
          notation: compact ? "compact" : "standard",
          maximumFractionDigits: compact ? 1 : 0,
        }).format(safe);
        // Plain spaces so the figure can wrap in narrow metric cells.
        return `${num} دولار`.replace(/ /g, " ");
      }
      return new Intl.NumberFormat(tag, {
        style: "currency",
        currency: "USD",
        notation: compact ? "compact" : "standard",
        maximumFractionDigits: compact ? 1 : 0,
      }).format(safe);
    },
    percent(value: number) {
      return new Intl.NumberFormat(tag, {
        style: "percent",
        maximumFractionDigits: 0,
      }).format(value);
    },
    date(value: string | number | Date | null | undefined, style: "short" | "medium" | "long" = "medium") {
      const d = toDate(value);
      if (!d) return "—";
      return new Intl.DateTimeFormat(tag, {
        dateStyle: style,
      }).format(d);
    },
    dateTime(value: string | number | Date | null | undefined) {
      const d = toDate(value);
      if (!d) return "—";
      return new Intl.DateTimeFormat(tag, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(d);
    },
  };
}

export type Formatters = ReturnType<typeof createFormatters>;
