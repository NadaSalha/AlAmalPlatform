"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/I18nProvider";
import { getJSON } from "@/lib/api";
import { COLOR_OPTIONS, MATERIAL_OPTIONS, PROSTHETIC_TYPES, SIZE_OPTIONS, prostheticLabel } from "@/lib/labels";
import type { InventoryItem } from "@/types/organization-portal";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import { createInventoryItem, isSameDetails, updateInventory } from "@/app/components/organizations/org-api";

/**
 * Add or edit a prosthetic inventory line.
 * - add: checks for an existing identical line first (original behaviour)
 * - edit: changes type/specifications; quantity is managed in the table
 */
export function ProstheticDialog({
  open,
  mode,
  orgId,
  item,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: "add" | "edit";
  orgId: string;
  item?: InventoryItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [material, setMaterial] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [typeError, setTypeError] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setTypeError(null);
    setQtyError(null);
    const d = (item?.details ?? {}) as Record<string, unknown>;
    setName(mode === "edit" ? item?.name ?? "" : "");
    setQuantity("1");
    setColor(mode === "edit" ? String(d.color ?? "") : "");
    setSize(mode === "edit" ? String(d.size ?? "") : "");
    setMaterial(mode === "edit" ? String(d.material ?? "") : "");
  }, [open, mode, item]);

  const buildDetails = () => {
    const details: Record<string, string> = {};
    if (color) details.color = color;
    if (size) details.size = size;
    if (material) details.material = material;
    return details;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    let invalid = false;
    if (!name) {
      setTypeError(t("inventory.errors.typeRequired"));
      invalid = true;
    }
    const qty = Number(quantity);
    if (mode === "add" && (!Number.isInteger(qty) || qty < 1)) {
      setQtyError(t("inventory.errors.quantity"));
      invalid = true;
    }
    if (invalid) return;

    setBusy(true);
    try {
      const details = buildDetails();
      if (mode === "add") {
        const existing = await getJSON<InventoryItem[]>(`/api/prosthetics/${orgId}/recent/inventory`, {
          credentials: "omit",
        });
        if (existing.some((i) => i.name === name && isSameDetails(i.details, details))) {
          setError(t("inventory.errors.duplicate"));
          return;
        }
        await createInventoryItem({ name, orgId, details, quantity: qty });
        toast.success(t("inventory.toast.added"));
      } else if (item) {
        await updateInventory(item, { name, details });
        toast.success(t("inventory.toast.updated"));
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error("[Inventory] save failed", err);
      setError(t("inventory.errors.saveFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!busy}
      title={mode === "add" ? t("inventory.addTitle") : t("inventory.editTitle")}
      description={mode === "add" ? t("inventory.addDescription") : t("inventory.editDescription")}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form="prosthetic-form" loading={busy} loadingText={t("common.saving")}>
            {mode === "add" ? t("inventory.add") : t("common.saveChanges")}
          </Button>
        </>
      }
    >
      <form id="prosthetic-form" noValidate onSubmit={submit} className="space-y-5">
        {error && <Alert tone="danger">{error}</Alert>}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("fields.prostheticType")} required error={typeError ?? undefined} className={mode === "edit" ? "sm:col-span-2" : ""}>
            <Select
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setTypeError(null);
              }}
            >
              <option value="">{t("fields.selectProsthetic")}</option>
              {PROSTHETIC_TYPES.map((type) => (
                <option key={type} value={type}>
                  {prostheticLabel(t, type)}
                </option>
              ))}
            </Select>
          </Field>
          {mode === "add" && (
            <Field label={t("inventory.fields.quantity")} required error={qtyError ?? undefined}>
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setQtyError(null);
                }}
              />
            </Field>
          )}
        </div>
        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">{t("inventory.specifications")}</legend>
          <p className="mt-1 text-[0.8125rem] text-ink-muted">{t("inventory.specificationsHint")}</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            <Field label={t("inventory.fields.size")} optionalLabel={t("common.optional")}>
              <Select value={size} onChange={(e) => setSize(e.target.value)}>
                <option value="">{t("inventory.any")}</option>
                {SIZE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("inventory.fields.color")} optionalLabel={t("common.optional")}>
              <Select value={color} onChange={(e) => setColor(e.target.value)}>
                <option value="">{t("inventory.any")}</option>
                {COLOR_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {t(`inventory.colors.${c.key}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("inventory.fields.material")} optionalLabel={t("common.optional")}>
              <Select value={material} onChange={(e) => setMaterial(e.target.value)}>
                <option value="">{t("inventory.any")}</option>
                {MATERIAL_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {t(`inventory.materials.${m.key}`)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </fieldset>
      </form>
    </Dialog>
  );
}
