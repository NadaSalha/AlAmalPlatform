"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Boxes, CheckCircle2, ExternalLink, Eye, Inbox, PackageCheck, Undo2, XCircle } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { isHttpUrl } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { cityLabel, detailKeyLabel, detailValueLabel, genderLabel, prostheticLabel } from "@/lib/labels";
import { cn } from "@/lib/cn";
import type { InventoryItem, OrgRequest } from "@/types/organization-portal";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { RequestStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { DescriptionList } from "@/components/ui/Card";
import { Alert, EmptyState } from "@/components/ui/Feedback";
import { acceptRequest, grantProsthetic, rejectRequest, releaseRequest } from "../org-api";

/* ---------------------------------------------------------------------------
 * Table
 * ------------------------------------------------------------------------ */
export function RequestTable({
  rows,
  loading,
  onView,
  caption,
  empty,
  compact = false,
}: {
  rows: OrgRequest[];
  loading?: boolean;
  onView: (r: OrgRequest) => void;
  caption: string;
  empty?: React.ReactNode;
  compact?: boolean;
}) {
  const { t, fmt } = useI18n();

  const columns: Column<OrgRequest>[] = [
    {
      key: "patient",
      header: t("org.requests.cols.patient"),
      mobile: "title",
      cell: (r) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-navy-900" dir="auto">
            {r.patient?.name || "—"}
          </p>
          <p className="text-xs text-ink-muted">
            {t("org.requests.reqId", { id: r.id })} · {fmt.date(r.created_at)}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: t("org.requests.cols.prosthetic"),
      cell: (r) => <span className="whitespace-nowrap">{prostheticLabel(t, r.patient?.disability_type)}</span>,
    },
    ...(compact
      ? []
      : ([
          {
            key: "age",
            header: t("org.requests.cols.age"),
            cell: (r) => <span className="tabular">{r.patient?.age ? fmt.number(r.patient.age) : "—"}</span>,
          },
          {
            key: "percent",
            header: t("org.requests.cols.disability"),
            cell: (r) => (
              <span className="tabular">
                {r.patient?.disability_percentage ? fmt.percent(r.patient.disability_percentage / 100) : "—"}
              </span>
            ),
          },
          {
            key: "city",
            header: t("org.requests.cols.city"),
            cell: (r) => cityLabel(t, r.patient?.city),
          },
        ] as Column<OrgRequest>[])),
    {
      key: "status",
      header: t("org.requests.cols.status"),
      cell: (r) => <RequestStatusBadge status={r.status} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">{t("common.actions")}</span>,
      align: "end",
      mobile: "actions",
      cell: (r) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(r)}
          leadingIcon={<Eye className="size-4" aria-hidden="true" />}
          aria-label={t("org.requests.viewFor", { name: r.patient?.name ?? "", id: r.id })}
        >
          {t("org.requests.review")}
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(r) => r.id}
      caption={caption}
      loading={loading}
      empty={empty ?? <EmptyState compact icon={<Inbox />} title={t("org.requests.empty")} />}
    />
  );
}

/* ---------------------------------------------------------------------------
 * Detail dialog with context-appropriate actions
 * ------------------------------------------------------------------------ */
type PendingAction = "accept" | "reject" | "release" | null;

export function RequestDetailDialog({
  request,
  orgId,
  open,
  onClose,
  onChanged,
}: {
  request: OrgRequest | null;
  orgId: string;
  open: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { t, fmt } = useI18n();
  const [confirm, setConfirm] = useState<PendingAction>(null);
  const [busy, setBusy] = useState(false);
  const [grantOpen, setGrantOpen] = useState(false);

  if (!request) return null;
  const p = request.patient;
  const isOpenQueue = request.status === "PENDING" && !request.organization_id;
  const isOurs = !isOpenQueue;
  const canProcess = isOurs && (request.status === "INPROGRESS" || request.status === "ASSIGNED" || request.status === "PENDING");

  const run = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm === "accept") await acceptRequest(request.id, orgId);
      if (confirm === "reject") await rejectRequest(request.id);
      if (confirm === "release") await releaseRequest(request.id);
      toast.success(t(`org.requests.toast.${confirm}`));
      setConfirm(null);
      onClose();
      onChanged();
    } catch (err) {
      console.error("[Requests] action failed", err);
      toast.error(t("org.requests.toast.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Dialog
        open={open && !confirm && !grantOpen}
        onClose={onClose}
        size="lg"
        title={t("org.requests.detailTitle", { id: request.id })}
        description={t("org.requests.receivedOn", { date: fmt.dateTime(request.created_at) })}
        footer={
          <>
            <Button variant="outline" onClick={onClose}>
              {t("common.close")}
            </Button>
            {isOpenQueue && (
              <Button variant="accent" onClick={() => setConfirm("accept")} leadingIcon={<CheckCircle2 className="size-4" aria-hidden="true" />}>
                {t("org.requests.accept")}
              </Button>
            )}
            {canProcess && (
              <>
                <Button variant="danger-outline" onClick={() => setConfirm("reject")} leadingIcon={<XCircle className="size-4" aria-hidden="true" />}>
                  {t("org.requests.reject")}
                </Button>
                <Button variant="outline" onClick={() => setConfirm("release")} leadingIcon={<Undo2 className="size-4" aria-hidden="true" />}>
                  {t("org.requests.release")}
                </Button>
                <Button onClick={() => setGrantOpen(true)} leadingIcon={<PackageCheck className="size-4" aria-hidden="true" />}>
                  {t("org.requests.grant")}
                </Button>
              </>
            )}
          </>
        }
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-canvas px-4 py-3">
            <span className="text-sm text-ink-muted">{t(`status.request.${request.status}.org`)}</span>
            <RequestStatusBadge status={request.status} />
          </div>
          <section>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.1em] text-ink-muted">{t("org.requests.patientSection")}</h3>
            <DescriptionList
              items={[
                { label: t("fields.fullName"), value: <span dir="auto">{p?.name || "—"}</span> },
                { label: t("fields.age"), value: p?.age ? fmt.number(p.age) : "—" },
                { label: t("fields.gender"), value: genderLabel(t, p?.gender) },
                { label: t("fields.city"), value: cityLabel(t, p?.city) },
                { label: t("fields.whatsapp"), value: p?.Phone ? <span dir="ltr">{p.Phone}</span> : "—" },
              ]}
            />
          </section>
          <section className="border-t border-line pt-6">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.1em] text-ink-muted">{t("patient.form.medical")}</h3>
            <DescriptionList
              items={[
                { label: t("fields.prostheticType"), value: prostheticLabel(t, p?.disability_type) },
                {
                  label: t("fields.disabilityPercentage"),
                  value: p?.disability_percentage ? fmt.percent(p.disability_percentage / 100) : "—",
                },
                {
                  label: t("fields.medicalReport"),
                  full: true,
                  value: isHttpUrl(p?.medical_reports_url) ? (
                    <a
                      href={p.medical_reports_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-teal-700 underline underline-offset-4"
                    >
                      {t("org.requests.openReport")}
                      <ExternalLink aria-hidden="true" className="size-3.5" />
                      <span className="sr-only">({t("common.opensNewTab")})</span>
                    </a>
                  ) : (
                    <span className="text-ink-muted">{t("org.requests.noReport")}</span>
                  ),
                },
              ]}
            />
          </section>
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirm !== null}
        onClose={() => !busy && setConfirm(null)}
        onConfirm={run}
        loading={busy}
        tone={confirm === "reject" ? "danger" : confirm === "accept" ? "accent" : "primary"}
        title={confirm ? t(`org.requests.confirm.${confirm}.title`) : ""}
        description={confirm ? t(`org.requests.confirm.${confirm}.body`, { name: p?.name ?? "" }) : ""}
        confirmLabel={confirm ? t(`org.requests.confirm.${confirm}.action`) : ""}
      />

      <GrantDialog
        open={grantOpen}
        request={request}
        orgId={orgId}
        onClose={() => setGrantOpen(false)}
        onGranted={() => {
          setGrantOpen(false);
          onClose();
          onChanged();
        }}
      />
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Grant workflow: choose a matching item from inventory
 * ------------------------------------------------------------------------ */
function GrantDialog({
  open,
  request,
  orgId,
  onClose,
  onGranted,
}: {
  open: boolean;
  request: OrgRequest;
  orgId: string;
  onClose: () => void;
  onGranted: () => void;
}) {
  const { t, fmt } = useI18n();
  const { data, loading, error, reload } = useApi<InventoryItem[]>(open ? `/api/prosthetics/${orgId}/recent/inventory` : null);
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const needed = request.patient?.disability_type;
  const matches = useMemo(
    () => (data ?? []).filter((i) => i.name === needed && Number(i.quantity) > 0),
    [data, needed]
  );

  useEffect(() => {
    if (open) setSelected(null);
  }, [open]);
  useEffect(() => {
    if (matches.length === 1) setSelected(matches[0].id);
  }, [matches]);

  const confirmGrant = async () => {
    const item = matches.find((m) => m.id === selected);
    if (!item) return;
    setBusy(true);
    try {
      await grantProsthetic(request, item);
      toast.success(t("org.requests.toast.granted", { name: request.patient?.name ?? "" }));
      onGranted();
    } catch (err) {
      console.error("[Requests] grant failed", err);
      toast.error(t("org.requests.toast.grantFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!busy}
      title={t("org.grant.title")}
      description={t("org.grant.description")}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {t("common.cancel")}
          </Button>
          <Button onClick={confirmGrant} disabled={!selected} loading={busy} leadingIcon={<PackageCheck className="size-4" aria-hidden="true" />}>
            {t("org.grant.confirm")}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <DescriptionList
          items={[
            { label: t("org.grant.patient"), value: <span dir="auto">{request.patient?.name}</span> },
            { label: t("org.grant.required"), value: prostheticLabel(t, needed) },
          ]}
        />
        {loading ? (
          <p role="status" className="text-sm text-ink-muted">
            {t("org.grant.loading")}
          </p>
        ) : error ? (
          <Alert tone="danger" action={<Button size="sm" variant="outline" onClick={reload}>{t("common.retry")}</Button>}>
            {t("org.grant.loadError")}
          </Alert>
        ) : matches.length === 0 ? (
          <div className="rounded-md border border-dashed border-line-strong">
            <EmptyState
              compact
              icon={<Boxes />}
              title={t("org.grant.noneTitle")}
              description={t("org.grant.noneBody", { type: prostheticLabel(t, needed) })}
              action={
                <Link
                  href={`/pages/dashboards/organization/${orgId}/inventory`}
                  className="text-sm font-semibold text-teal-700 underline underline-offset-4"
                >
                  {t("org.grant.goToInventory")}
                </Link>
              }
            />
          </div>
        ) : (
          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-navy-900">{t("org.grant.choose")}</legend>
            <div className="space-y-2">
              {matches.map((item) => {
                const details = Object.entries(item.details ?? {});
                const checked = selected === item.id;
                return (
                  <label
                    key={item.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 transition-colors",
                      "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-teal-600",
                      checked ? "border-teal-600 bg-teal-50" : "border-line-strong hover:bg-canvas"
                    )}
                  >
                    <input
                      type="radio"
                      name="grant-item"
                      value={item.id}
                      checked={checked}
                      onChange={() => setSelected(item.id)}
                      className="size-4 accent-teal-700"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-navy-900">
                        {details.length
                          ? details.map(([k, v]) => `${detailKeyLabel(t, k)}: ${detailValueLabel(t, k, v)}`).join(" · ")
                          : t("org.grant.standard")}
                      </span>
                    </span>
                    <span className="tabular shrink-0 text-xs font-semibold text-ink-muted">
                      {t("org.grant.inStock", { count: fmt.number(item.quantity) })}
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-ink-muted">{t("org.grant.note")}</p>
          </fieldset>
        )}
      </div>
    </Dialog>
  );
}
