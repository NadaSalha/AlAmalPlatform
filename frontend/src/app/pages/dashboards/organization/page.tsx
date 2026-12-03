"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Boxes, CheckCircle2, ClipboardList, Hourglass, Inbox, Megaphone, Plus } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import { fundingPercent } from "@/lib/labels";
import type { InventoryItem, OrgCampaign, OrgRequest } from "@/types/organization-portal";
import { useOrg } from "@/app/components/organizations/OrgContext";
import { RequestDetailDialog, RequestTable } from "@/app/components/organizations/requests/RequestComponents";
import { PageHeader } from "@/components/ui/Navigation";
import { MetricGroup, EmptyState, ErrorState, ProgressBar, Skeleton } from "@/components/ui/Feedback";
import { Card, CardHeader } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { RequestStatusBadge } from "@/components/ui/Badge";

export default function OrganizationOverviewPage() {
  const { t, fmt } = useI18n();
  const { orgId, org } = useOrg();
  const base = `/pages/dashboards/organization/${orgId}`;

  const ours = useApi<OrgRequest[]>(`/api/requests/${orgId}/recent?limit=500`);
  const queue = useApi<OrgRequest[]>(`/api/requests/recent?limit=200`);
  const inventory = useApi<InventoryItem[]>(`/api/prosthetics/${orgId}/recent/inventory`);
  const campaigns = useApi<OrgCampaign[]>(`/api/campaigns/${orgId}/active/campaigns?limit=3`);

  const [selected, setSelected] = useState<OrgRequest | null>(null);

  const counts = useMemo(() => {
    const list = ours.data ?? [];
    return {
      inProgress: list.filter((r) => r.status === "INPROGRESS" || r.status === "ASSIGNED").length,
      completed: list.filter((r) => r.status === "COMPLETED").length,
    };
  }, [ours.data]);

  const available = useMemo(
    () => (inventory.data ?? []).reduce((sum, i) => sum + (Number(i.quantity) || 0), 0),
    [inventory.data]
  );

  // Recent activity: the organization's requests ordered by last update.
  const activity = useMemo(
    () =>
      [...(ours.data ?? [])]
        .sort((a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime())
        .slice(0, 5),
    [ours.data]
  );

  const reloadAll = () => {
    ours.reload();
    queue.reload();
    inventory.reload();
  };

  const firstLoad = (ours.loading && !ours.data) || (queue.loading && !queue.data);

  return (
    <>
      <PageHeader
        eyebrow={t("org.overview.eyebrow")}
        title={org?.name ? t("org.overview.title", { name: org.name }) : t("org.nav.overview")}
        description={t("org.overview.description")}
        actions={
          <>
            <ButtonLink href={`${base}/requests`} variant="outline" leadingIcon={<ClipboardList className="size-4" aria-hidden="true" />}>
              {t("org.overview.reviewRequests")}
            </ButtonLink>
            <ButtonLink href={`${base}/campaigns/new`} leadingIcon={<Plus className="size-4" aria-hidden="true" />}>
              {t("org.campaigns.new")}
            </ButtonLink>
          </>
        }
      />

      <MetricGroup
        loading={firstLoad}
        columns={5}
        metrics={[
          {
            label: t("org.metrics.totalRequests"),
            value: fmt.number(org?._count?.requests ?? (ours.data?.length ?? 0)),
            hint: t("org.metrics.totalRequestsHint"),
            icon: <ClipboardList />,
          },
          {
            label: t("org.metrics.openQueue"),
            value: fmt.number(queue.data?.length ?? 0),
            hint: t("org.metrics.openQueueHint"),
            icon: <Inbox />,
          },
          { label: t("org.metrics.inProgress"), value: fmt.number(counts.inProgress), icon: <Hourglass /> },
          { label: t("org.metrics.completed"), value: fmt.number(counts.completed), icon: <CheckCircle2 /> },
          {
            label: t("org.metrics.available"),
            value: inventory.loading && !inventory.data ? <Skeleton className="h-7 w-12" /> : fmt.number(available),
            hint: t("org.metrics.availableHint"),
            icon: <Boxes />,
          },
        ]}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card as="section" aria-labelledby="queue-title">
          <CardHeader
            id="queue-title"
            title={t("org.overview.queueTitle")}
            description={t("org.overview.queueDescription")}
            actions={
              <Link href={`${base}/requests`} className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline underline-offset-4">
                {t("common.viewAll")}
                <ArrowRight aria-hidden="true" className="flip-rtl size-4" />
              </Link>
            }
          />
          <div className="p-4 sm:p-5">
            {queue.error ? (
              <ErrorState compact onRetry={queue.reload} />
            ) : (
              <RequestTable
                compact
                rows={(queue.data ?? []).slice(0, 5)}
                loading={queue.loading && !queue.data}
                onView={setSelected}
                caption={t("org.overview.queueTitle")}
                empty={<EmptyState compact icon={<Inbox />} title={t("org.overview.queueEmpty")} description={t("org.overview.queueEmptyBody")} />}
              />
            )}
          </div>
        </Card>

        <Card as="section" aria-labelledby="activity-title">
          <CardHeader id="activity-title" title={t("org.overview.activityTitle")} />
          {ours.error ? (
            <ErrorState compact onRetry={ours.reload} />
          ) : ours.loading && !ours.data ? (
            <div className="space-y-4 p-5">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <EmptyState compact icon={<ClipboardList />} title={t("org.overview.activityEmpty")} />
          ) : (
            <ol className="divide-y divide-line">
              {activity.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(r)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-start hover:bg-canvas sm:px-6"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-navy-900" dir="auto">
                        {r.patient?.name}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        {t("org.requests.reqId", { id: r.id })} · {fmt.dateTime(r.updated_at ?? r.created_at)}
                      </span>
                    </span>
                    <RequestStatusBadge status={r.status} />
                  </button>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <section aria-labelledby="active-campaigns-title" className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="active-campaigns-title" className="text-lg font-bold text-navy-900">
            {t("org.overview.campaignsTitle")}
          </h2>
          <Link href={`${base}/campaigns`} className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline underline-offset-4">
            {t("org.overview.manageCampaigns")}
            <ArrowRight aria-hidden="true" className="flip-rtl size-4" />
          </Link>
        </div>
        {campaigns.error ? (
          <Card>
            <ErrorState compact onRetry={campaigns.reload} />
          </Card>
        ) : campaigns.loading && !campaigns.data ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-36 w-full rounded-lg" />
            ))}
          </div>
        ) : (campaigns.data ?? []).length === 0 ? (
          <Card>
            <EmptyState
              compact
              icon={<Megaphone />}
              title={t("org.overview.noCampaigns")}
              action={
                <ButtonLink href={`${base}/campaigns/new`} size="sm">
                  {t("org.campaigns.new")}
                </ButtonLink>
              }
            />
          </Card>
        ) : (
          <ul className="grid gap-4 md:grid-cols-3">
            {(campaigns.data ?? []).map((c) => {
              const pct = fundingPercent(c.collected_amount, c.target_amount);
              return (
                <li key={c.id} className="rounded-lg border border-line bg-white p-5 shadow-xs">
                  <p className="line-clamp-1 font-bold text-navy-900">{c.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{c.description}</p>
                  <div className="mt-4 flex items-baseline justify-between text-sm">
                    <span className="tabular font-semibold text-navy-900">{fmt.currency(c.collected_amount)}</span>
                    <span className="tabular text-xs text-ink-muted">
                      {t("campaigns.ofGoal", { goal: fmt.currency(c.target_amount) })}
                    </span>
                  </div>
                  <ProgressBar
                    className="mt-2"
                    size="sm"
                    value={pct}
                    label={t("campaigns.fundingProgress")}
                    valueText={fmt.percent(pct / 100)}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <RequestDetailDialog
        request={selected}
        orgId={orgId}
        open={selected !== null}
        onClose={() => setSelected(null)}
        onChanged={reloadAll}
      />
    </>
  );
}
