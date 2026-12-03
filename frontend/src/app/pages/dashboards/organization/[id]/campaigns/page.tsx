"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, Eye, Megaphone, PencilLine, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import { fundingPercent } from "@/lib/labels";
import type { OrgCampaign } from "@/types/organization-portal";
import CampaignForm from "@/app/components/organizations/campaigns/CampaignForm";
import type { CampaignInitialData } from "@/app/hooks/useCampaignForm";
import { deleteCampaign } from "@/app/components/organizations/org-api";
import { PageHeader } from "@/components/ui/Navigation";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CampaignStatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { EmptyState, ErrorState, MetricGroup, ProgressBar } from "@/components/ui/Feedback";
import { CampaignImage, FundingProgress } from "@/components/campaigns/CampaignCard";

export default function CampaignsPage() {
  const { t, fmt } = useI18n();
  const params = useParams<{ id: string }>();
  const orgId = Number(params.id);

  const { data, loading, error, reload } = useApi<OrgCampaign[]>(`/api/campaigns/${orgId}`);
  const items = useMemo(() => data ?? [], [data]);

  const [editing, setEditing] = useState<OrgCampaign | null>(null);
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<OrgCampaign | null>(null);
  const [toDelete, setToDelete] = useState<OrgCampaign | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const totals = useMemo(
    () => ({
      active: items.filter((c) => c.status === "ACTIVE").length,
      raised: items.reduce((s, c) => s + (Number(c.collected_amount) || 0), 0),
      goal: items.filter((c) => c.status === "ACTIVE").reduce((s, c) => s + (Number(c.target_amount) || 0), 0),
    }),
    [items]
  );

  // Keep the stored image so editing does NOT wipe the photo.
  const editInitialData: CampaignInitialData | undefined = editing
    ? {
        id: editing.id,
        title: editing.title,
        description: editing.description,
        target_amount: editing.target_amount,
        start_date: editing.start_date,
        end_date: editing.end_date,
        status:
          editing.status === "ACTIVE" || editing.status === "COMPLETED" || editing.status === "CANCELED"
            ? editing.status
            : "ACTIVE",
        image: editing.imageUrl || editing.image,
      }
    : undefined;

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteCampaign(toDelete.id);
      toast.success(t("org.campaigns.toast.deleted"));
      setToDelete(null);
      reload();
    } catch (err) {
      console.error("[Campaigns] delete failed", err);
      toast.error(t("org.campaigns.toast.deleteFailed"));
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<OrgCampaign>[] = [
    {
      key: "campaign",
      header: t("org.campaigns.cols.campaign"),
      mobile: "title",
      cell: (c) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative hidden size-12 shrink-0 overflow-hidden rounded-md bg-ivory sm:block">
            <CampaignImage src={c.imageUrl || c.image} alt="" sizes="48px" />
          </div>
          <div className="min-w-0">
            <p className="line-clamp-1 font-semibold text-navy-900">{c.title}</p>
            <p className="flex items-center gap-1 text-xs text-ink-muted">
              <CalendarDays aria-hidden="true" className="size-3" />
              {fmt.date(c.start_date)} – {fmt.date(c.end_date)}
            </p>
          </div>
        </div>
      ),
    },
    { key: "status", header: t("org.campaigns.cols.status"), cell: (c) => <CampaignStatusBadge status={c.status} /> },
    {
      key: "progress",
      header: t("org.campaigns.cols.progress"),
      className: "min-w-48",
      cell: (c) => {
        const pct = fundingPercent(c.collected_amount, c.target_amount);
        return (
          <div className="min-w-40">
            <div className="mb-1.5 flex justify-between gap-2 text-xs">
              <span className="tabular font-semibold text-navy-900">{fmt.currency(c.collected_amount)}</span>
              <span className="tabular text-ink-muted">{fmt.currency(c.target_amount)}</span>
            </div>
            <ProgressBar size="sm" value={pct} label={t("campaigns.fundingProgress")} valueText={fmt.percent(pct / 100)} />
          </div>
        );
      },
    },
    {
      key: "actions",
      header: <span className="sr-only">{t("common.actions")}</span>,
      align: "end",
      mobile: "actions",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => setViewing(c)} aria-label={t("org.campaigns.viewFor", { title: c.title })}>
            <Eye className="size-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setEditing(c)} aria-label={t("org.campaigns.editFor", { title: c.title })}>
            <PencilLine className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost-danger"
            size="icon-sm"
            onClick={() => setToDelete(c)}
            aria-label={t("org.campaigns.deleteFor", { title: c.title })}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  const formOpen = creating || editing !== null;
  const closeForm = () => {
    if (saving) return;
    setCreating(false);
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t("org.nav.overview"), href: "/pages/dashboards/organization" }, { label: t("org.nav.campaigns") }]}
        title={t("org.campaigns.title")}
        description={t("org.campaigns.description")}
        actions={
          <Button onClick={() => setCreating(true)} leadingIcon={<Plus className="size-4" aria-hidden="true" />}>
            {t("org.campaigns.new")}
          </Button>
        }
      />

      <MetricGroup
        loading={loading && !data}
        columns={3}
        metrics={[
          { label: t("org.campaigns.metrics.active"), value: fmt.number(totals.active), icon: <Megaphone /> },
          { label: t("org.campaigns.metrics.raised"), value: fmt.currency(totals.raised), hint: t("org.campaigns.metrics.raisedHint") },
          { label: t("org.campaigns.metrics.goal"), value: fmt.currency(totals.goal), hint: t("org.campaigns.metrics.goalHint") },
        ]}
      />

      <div className="mt-6">
        {error ? (
          <div className="rounded-lg border border-line bg-white">
            <ErrorState onRetry={reload} />
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={items}
            getRowKey={(c) => c.id}
            caption={t("org.campaigns.title")}
            loading={loading && !data}
            empty={
              <EmptyState
                compact
                icon={<Megaphone />}
                title={t("org.campaigns.emptyTitle")}
                description={t("org.campaigns.emptyBody")}
                action={
                  <Button size="sm" onClick={() => setCreating(true)}>
                    {t("org.campaigns.new")}
                  </Button>
                }
              />
            }
          />
        )}
      </div>

      {/* Create / edit */}
      <Dialog
        open={formOpen}
        onClose={closeForm}
        dismissible={!saving}
        size="lg"
        title={editing ? t("org.campaigns.editTitle") : t("org.campaigns.newTitle")}
        description={t("org.campaigns.formDescription")}
        footer={
          <>
            <Button variant="outline" onClick={closeForm} disabled={saving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" form="campaign-form" loading={saving} loadingText={t("common.saving")}>
              {editing ? t("common.saveChanges") : t("org.campaigns.create")}
            </Button>
          </>
        }
      >
        {formOpen && (
          <CampaignForm
            key={editing ? `edit-${editing.id}` : "create"}
            formId="campaign-form"
            hideActions
            orgId={orgId}
            mode={editing ? "edit" : "create"}
            initialData={editInitialData}
            onSubmittingChange={setSaving}
            onSuccess={() => {
              toast.success(editing ? t("org.campaigns.toast.updated") : t("org.campaigns.toast.created"));
              setCreating(false);
              setEditing(null);
              reload();
            }}
          />
        )}
      </Dialog>

      {/* Details */}
      <Dialog
        open={viewing !== null}
        onClose={() => setViewing(null)}
        size="lg"
        title={viewing?.title ?? ""}
        footer={
          viewing && (
            <>
              <Button variant="outline" onClick={() => setViewing(null)}>
                {t("common.close")}
              </Button>
              <Button
                onClick={() => {
                  const c = viewing;
                  setViewing(null);
                  setEditing(c);
                }}
                leadingIcon={<PencilLine className="size-4" aria-hidden="true" />}
              >
                {t("org.campaigns.edit")}
              </Button>
            </>
          )
        }
      >
        {viewing && (
          <div className="space-y-6">
            <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-ivory">
              <CampaignImage src={viewing.imageUrl || viewing.image} alt="" sizes="640px" />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted">
              <CampaignStatusBadge status={viewing.status} />
              <span className="flex items-center gap-1.5">
                <CalendarDays aria-hidden="true" className="size-4" />
                {fmt.date(viewing.start_date, "long")} – {fmt.date(viewing.end_date, "long")}
              </span>
            </div>
            <FundingProgress collected={viewing.collected_amount} target={viewing.target_amount} />
            <p className="whitespace-pre-line text-[0.9375rem] leading-relaxed text-ink" dir="auto">
              {viewing.description}
            </p>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => !deleting && setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        tone="danger"
        title={t("org.campaigns.deleteTitle")}
        description={toDelete ? t("org.campaigns.deleteBody", { title: toDelete.title }) : ""}
        confirmLabel={t("org.campaigns.deleteConfirm")}
      >
        {toDelete && toDelete.collected_amount > 0 && (
          <p className="rounded-md bg-warning-50 px-3 py-2 text-sm text-warning-700">
            {t("org.campaigns.deleteWarning", { amount: fmt.currency(toDelete.collected_amount) })}
          </p>
        )}
      </ConfirmDialog>

      <div className="mt-4 text-end">
        <ButtonLink href={`/pages/dashboards/organization/${orgId}/campaigns/new`} variant="link" className="text-sm">
          {t("org.campaigns.openFullPage")}
        </ButtonLink>
      </div>
    </>
  );
}
