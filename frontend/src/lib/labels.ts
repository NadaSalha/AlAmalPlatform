/**
 * Mapping between stored API values and translation keys.
 *
 * API enum values and stored strings are NEVER translated or renamed — they
 * are sent to and read from the backend exactly as before. Only their
 * presentation goes through `t()`.
 */
import type { TFunction } from "@/i18n/translate";

export const PROSTHETIC_TYPES = [
  "RIGHT_ARM",
  "LEFT_ARM",
  "RIGHT_HAND",
  "LEFT_HAND",
  "RIGHT_LEG",
  "LEFT_LEG",
  "RIGHT_FOOT",
  "LEFT_FOOT",
] as const;
export type ProstheticType = (typeof PROSTHETIC_TYPES)[number];

export const REQUEST_STATUSES = [
  "PENDING",
  "INPROGRESS",
  "ASSIGNED",
  "COMPLETED",
  "REJECTED",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const CAMPAIGN_STATUS_VALUES = ["ACTIVE", "COMPLETED", "CANCELED"] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUS_VALUES)[number];

/** City values are stored in Arabic (existing data); labels are translated. */
export const CITY_OPTIONS = [
  { value: "غزة", key: "gaza" },
  { value: "شمال غزة", key: "northGaza" },
  { value: "دير البلح", key: "deirAlBalah" },
  { value: "خان يونس", key: "khanYounis" },
  { value: "رفح", key: "rafah" },
] as const;

export const ORGANIZATION_TYPES = ["hospital", "charity", "clinic"] as const;

/** Inventory detail values (stored as-is). */
export const COLOR_OPTIONS = [
  { value: "أبيض", key: "white" },
  { value: "أسود", key: "black" },
] as const;
export const SIZE_OPTIONS = ["S", "M", "L", "XL"] as const;
export const MATERIAL_OPTIONS = [
  { value: "الكربون", key: "carbon" },
  { value: "الألمنيوم", key: "aluminium" },
  { value: "البلاستيك", key: "plastic" },
  { value: "الحديد", key: "steel" },
] as const;

export function prostheticLabel(t: TFunction, type: string | null | undefined): string {
  if (!type) return "—";
  return t(`prosthetic.${type}`);
}

export function requestStatusLabel(t: TFunction, status: string | null | undefined): string {
  if (!status) return "—";
  return t(`status.request.${status}.label`);
}

export function campaignStatusLabel(t: TFunction, status: string | null | undefined): string {
  if (!status) return "—";
  return t(`status.campaign.${status}`);
}

export function cityLabel(t: TFunction, value: string | null | undefined): string {
  if (!value) return "—";
  const match = CITY_OPTIONS.find((c) => c.value === value);
  return match ? t(`cities.${match.key}`) : value;
}

export function genderLabel(t: TFunction, value: string | null | undefined): string {
  if (value === "MALE") return t("common.gender.male");
  if (value === "FEMALE") return t("common.gender.female");
  return "—";
}

export function organizationTypeLabel(t: TFunction, value: string | null | undefined): string {
  if (!value) return "—";
  return (ORGANIZATION_TYPES as readonly string[]).includes(value)
    ? t(`organizationTypes.${value}`)
    : value;
}

export function detailValueLabel(t: TFunction, key: string, value: unknown): string {
  const raw = String(value ?? "");
  if (key === "color") {
    const m = COLOR_OPTIONS.find((c) => c.value === raw);
    return m ? t(`inventory.colors.${m.key}`) : raw;
  }
  if (key === "material") {
    const m = MATERIAL_OPTIONS.find((c) => c.value === raw);
    return m ? t(`inventory.materials.${m.key}`) : raw;
  }
  return raw;
}

export function detailKeyLabel(t: TFunction, key: string): string {
  if (key === "size" || key === "color" || key === "material") return t(`inventory.fields.${key}`);
  return key;
}

/** Funding progress in [0, 100]. */
export function fundingPercent(collected: number | null | undefined, target: number | null | undefined): number {
  const c = Number(collected) || 0;
  const tg = Number(target) || 0;
  if (tg <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((c / tg) * 100)));
}
