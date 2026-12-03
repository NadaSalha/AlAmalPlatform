"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Boxes, Minus, PackageCheck, PencilLine, Plus, Search, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import { PROSTHETIC_TYPES, detailKeyLabel, detailValueLabel, prostheticLabel } from "@/lib/labels";
import type { InventoryItem } from "@/types/organization-portal";
import { PageHeader, Segmented, TabPanel, Tabs } from "@/components/ui/Navigation";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EmptyState, ErrorState, MetricGroup } from "@/components/ui/Feedback";
import { ProstheticDialog } from "@/app/components/prosthetics/ProstheticDialog";
import { deleteInventoryItem, updateInventory } from "@/app/components/organizations/org-api";

type Availability = "all" | "in" | "out";
type GrantedRow = InventoryItem & { patientName: string; rowKey: string };

const LOW_STOCK = 2;

function Specs({ details }: { details?: Record<string, unknown> | null }) {
  const { t } = useI18n();
  const entries = Object.entries(details ?? {});
  if (entries.length === 0) return <span className="text-ink-muted">{t("inventory.noSpecs")}</span>;
  return (
    <span className="flex flex-wrap gap-1.5">
      {entries.map(([k, v]) => (
        <span key={k} className="inline-flex items-center gap-1 rounded bg-navy-50 px-2 py-0.5 text-xs text-navy-900">
          <span className="text-ink-muted">{detailKeyLabel(t, k)}:</span>
          <span className="font-semibold">{detailValueLabel(t, k, v)}</span>
        </span>
      ))}
    </span>
  );
}

export default function InventoryPage() {
  const { t, fmt } = useI18n();
  const { id } = useParams<{ id: string }>();
  const orgId = String(id);

  const inventory = useApi<InventoryItem[]>(`/api/prosthetics/${orgId}/recent/inventory`);
  const granted = useApi<InventoryItem[]>(`/api/prosthetics/organization/${orgId}/granted`);

  // Optimistic quantity overrides so +/- feels instant.
  const [qtyOverride, setQtyOverride] = useState<Record<number, number>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [tab, setTab] = useState<"stock" | "granted">("stock");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [availability, setAvailability] = useState<Availability>("all");
  const [dialog, setDialog] = useState<{ mode: "add" | "edit"; item?: InventoryItem } | null>(null);
  const [toDelete, setToDelete] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const items = useMemo(
    () =>
      (inventory.data ?? []).map((i) => ({
        ...i,
        quantity: qtyOverride[i.id] ?? (Number(i.quantity) || 0),
      })),
    [inventory.data, qtyOverride]
  );

  const grantedRows: GrantedRow[] = useMemo(
    () =>
      (granted.data ?? []).flatMap((item) =>
        item.requests && item.requests.length > 0
          ? item.requests.map((r, idx) => ({ ...item, patientName: r.patient?.name || "—", rowKey: `${item.id}-${idx}` }))
          : [{ ...item, patientName: "—", rowKey: `${item.id}-0` }]
      ),
    [granted.data]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (typeFilter !== "ALL" && i.name !== typeFilter) return false;
      if (availability === "in" && i.quantity <= 0) return false;
      if (availability === "out" && i.quantity > 0) return false;
      if (!q) return true;
      const specs = Object.entries(i.details ?? {})
        .map(([k, v]) => `${detailValueLabel(t, k, v)} ${String(v)}`)
        .join(" ")
        .toLowerCase();
      return prostheticLabel(t, i.name).toLowerCase().includes(q) || i.name.toLowerCase().includes(q) || specs.includes(q);
    });
  }, [items, search, typeFilter, availability, t]);

  const totals = useMemo(
    () => ({
      units: items.reduce((s, i) => s + i.quantity, 0),
      lines: items.length,
      out: items.filter((i) => i.quantity <= 0).length,
    }),
    [items]
  );

  const changeQty = async (item: InventoryItem, next: number) => {
    if (next < 0) return;
    const previous = item.quantity;
    setQtyOverride((o) => ({ ...o, [item.id]: next }));
    setBusyId(item.id);
    try {
      await updateInventory({ ...item, quantity: previous }, { quantity: next });
    } catch (err) {
      console.error("[Inventory] quantity update failed", err);
      setQtyOverride((o) => ({ ...o, [item.id]: previous }));
      toast.error(t("inventory.errors.saveFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteInventoryItem(toDelete);
      toast.success(t("inventory.toast.deleted"));
      setToDelete(null);
      setQtyOverride({});
      inventory.reload();
    } catch (err) {
      console.error("[Inventory] delete failed", err);
      toast.error(t("inventory.errors.deleteFailed"));
    } finally {
      setDeleting(false);
    }
  };

  const stockColumns: Column<InventoryItem>[] = [
    {
      key: "type",
      header: t("inventory.cols.type"),
      mobile: "title",
      cell: (i) => (
        <div>
          <p className="font-semibold text-navy-900">{prostheticLabel(t, i.name)}</p>
          <p className="text-xs text-ink-muted" dir="ltr">
            {i.name}
          </p>
        </div>
      ),
    },
    { key: "specs", header: t("inventory.cols.specs"), cell: (i) => <Specs details={i.details} /> },
    {
      key: "qty",
      header: t("inventory.cols.quantity"),
      cell: (i) => (
        <div className="inline-flex items-center gap-1 rounded-md border border-line-strong bg-white p-0.5">
          <button
            type="button"
            onClick={() => changeQty(i, i.quantity - 1)}
            disabled={i.quantity <= 0 || busyId === i.id}
            className="flex size-8 items-center justify-center rounded text-navy-900 hover:bg-navy-50 disabled:opacity-40"
            aria-label={t("inventory.decrease", { type: prostheticLabel(t, i.name) })}
          >
            <Minus className="size-3.5" aria-hidden="true" />
          </button>
          <span className="tabular w-9 text-center text-sm font-bold text-navy-900" aria-live="polite">
            {fmt.number(i.quantity)}
          </span>
          <button
            type="button"
            onClick={() => changeQty(i, i.quantity + 1)}
            disabled={busyId === i.id}
            className="flex size-8 items-center justify-center rounded text-navy-900 hover:bg-navy-50 disabled:opacity-40"
            aria-label={t("inventory.increase", { type: prostheticLabel(t, i.name) })}
          >
            <Plus className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ),
    },
    {
      key: "availability",
      header: t("inventory.cols.availability"),
      cell: (i) =>
        i.quantity <= 0 ? (
          <Badge tone="danger" dot>
            {t("inventory.out")}
          </Badge>
        ) : i.quantity <= LOW_STOCK ? (
          <Badge tone="warning" dot>
            {t("inventory.low")}
          </Badge>
        ) : (
          <Badge tone="success" dot>
            {t("inventory.in")}
          </Badge>
        ),
    },
    {
      key: "granted",
      header: t("inventory.cols.granted"),
      cell: (i) => (i.is_granted ? <Badge tone="teal">{t("inventory.grantedYes")}</Badge> : <span className="text-ink-muted">—</span>),
    },
    {
      key: "updated",
      header: t("inventory.cols.updated"),
      cell: (i) => <span className="whitespace-nowrap text-ink-muted">{fmt.date(i.updated_at)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">{t("common.actions")}</span>,
      align: "end",
      mobile: "actions",
      cell: (i) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setDialog({ mode: "edit", item: i })}
            aria-label={t("inventory.editFor", { type: prostheticLabel(t, i.name) })}
          >
            <PencilLine className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost-danger"
            size="icon-sm"
            onClick={() => setToDelete(i)}
            aria-label={t("inventory.deleteFor", { type: prostheticLabel(t, i.name) })}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  const grantedColumns: Column<GrantedRow>[] = [
    {
      key: "type",
      header: t("inventory.cols.type"),
      mobile: "title",
      cell: (i) => <span className="font-semibold text-navy-900">{prostheticLabel(t, i.name)}</span>,
    },
    { key: "specs", header: t("inventory.cols.specs"), cell: (i) => <Specs details={i.details} /> },
    { key: "patient", header: t("inventory.cols.patient"), cell: (i) => <span dir="auto">{i.patientName}</span> },
    {
      key: "date",
      header: t("inventory.cols.grantedOn"),
      cell: (i) => <span className="whitespace-nowrap text-ink-muted">{fmt.date(i.updated_at)}</span>,
    },
  ];

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t("org.nav.overview"), href: "/pages/dashboards/organization" }, { label: t("org.nav.inventory") }]}
        title={t("inventory.title")}
        description={t("inventory.description")}
        actions={
          <Button onClick={() => setDialog({ mode: "add" })} leadingIcon={<Plus className="size-4" aria-hidden="true" />}>
            {t("inventory.add")}
          </Button>
        }
      />

      <MetricGroup
        loading={inventory.loading && !inventory.data}
        columns={4}
        metrics={[
          { label: t("inventory.metrics.units"), value: fmt.number(totals.units), icon: <Boxes /> },
          { label: t("inventory.metrics.lines"), value: fmt.number(totals.lines), hint: t("inventory.metrics.linesHint") },
          { label: t("inventory.metrics.out"), value: fmt.number(totals.out) },
          {
            label: t("inventory.metrics.granted"),
            value: granted.loading && !granted.data ? "—" : fmt.number(grantedRows.length),
            icon: <PackageCheck />,
          },
        ]}
      />

      <div className="mt-8">
        <Tabs
          idBase="inventory"
          label={t("inventory.tabsLabel")}
          value={tab}
          onChange={setTab}
          items={[
            { value: "stock", label: t("inventory.tabStock"), count: inventory.data ? items.length : undefined },
            { value: "granted", label: t("inventory.tabGranted"), count: granted.data ? grantedRows.length : undefined },
          ]}
        />
        <TabPanel idBase="inventory" value={tab} className="pt-5">
          {tab === "stock" ? (
            <>
              <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="lg:max-w-xs lg:flex-1">
                  <label htmlFor="inv-search" className="sr-only">
                    {t("inventory.search")}
                  </label>
                  <Input
                    id="inv-search"
                    type="search"
                    leadingIcon={<Search />}
                    placeholder={t("inventory.searchPlaceholder")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="sm:w-60">
                  <label htmlFor="inv-type" className="sr-only">
                    {t("inventory.filterType")}
                  </label>
                  <Select id="inv-type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="ALL">{t("inventory.allTypes")}</option>
                    {PROSTHETIC_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {prostheticLabel(t, type)}
                      </option>
                    ))}
                  </Select>
                </div>
                <Segmented
                  label={t("inventory.filterAvailability")}
                  value={availability}
                  onChange={setAvailability}
                  options={[
                    { value: "all", label: t("inventory.all") },
                    { value: "in", label: t("inventory.in") },
                    { value: "out", label: t("inventory.out") },
                  ]}
                />
              </div>
              {inventory.error ? (
                <div className="rounded-lg border border-line bg-white">
                  <ErrorState onRetry={inventory.reload} />
                </div>
              ) : (
                <DataTable
                  columns={stockColumns}
                  rows={filtered}
                  getRowKey={(i) => i.id}
                  caption={t("inventory.tabStock")}
                  loading={inventory.loading && !inventory.data}
                  empty={
                    items.length === 0 ? (
                      <EmptyState
                        compact
                        icon={<Boxes />}
                        title={t("inventory.emptyTitle")}
                        description={t("inventory.emptyBody")}
                        action={
                          <Button size="sm" onClick={() => setDialog({ mode: "add" })}>
                            {t("inventory.add")}
                          </Button>
                        }
                      />
                    ) : (
                      <EmptyState compact icon={<Search />} title={t("common.noMatches")} description={t("common.noMatchesBody")} />
                    )
                  }
                />
              )}
            </>
          ) : granted.error ? (
            <div className="rounded-lg border border-line bg-white">
              <ErrorState onRetry={granted.reload} />
            </div>
          ) : (
            <DataTable
              columns={grantedColumns}
              rows={grantedRows}
              getRowKey={(r) => r.rowKey}
              caption={t("inventory.tabGranted")}
              loading={granted.loading && !granted.data}
              empty={<EmptyState compact icon={<PackageCheck />} title={t("inventory.grantedEmpty")} />}
            />
          )}
        </TabPanel>
      </div>

      <ProstheticDialog
        open={dialog !== null}
        mode={dialog?.mode ?? "add"}
        item={dialog?.item}
        orgId={orgId}
        onClose={() => setDialog(null)}
        onSaved={() => {
          setQtyOverride({});
          inventory.reload();
        }}
      />

      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => !deleting && setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        tone="danger"
        title={t("inventory.deleteTitle")}
        description={
          toDelete
            ? t("inventory.deleteBody", { type: prostheticLabel(t, toDelete.name), count: fmt.number(toDelete.quantity) })
            : ""
        }
        confirmLabel={t("inventory.deleteConfirm")}
      />
    </>
  );
}
