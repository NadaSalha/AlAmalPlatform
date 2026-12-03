"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Search } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import { prostheticLabel, REQUEST_STATUSES } from "@/lib/labels";
import type { OrgRequest } from "@/types/organization-portal";
import { RequestDetailDialog, RequestTable } from "@/app/components/organizations/requests/RequestComponents";
import { PageHeader, TabPanel, Tabs } from "@/components/ui/Navigation";
import { Input, Select } from "@/components/ui/Field";
import { ErrorState } from "@/components/ui/Feedback";

type Tab = "queue" | "ours";

export default function RequestsPage() {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const orgId = String(id);

  const [tab, setTab] = useState<Tab>("queue");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const [selected, setSelected] = useState<OrgRequest | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Open queue is searched server-side (name / city), as before.
  const queuePath = `/api/requests/recent?limit=200${debounced ? `&search=${encodeURIComponent(debounced)}` : ""}`;
  const queue = useApi<OrgRequest[]>(queuePath);
  const ours = useApi<OrgRequest[]>(`/api/requests/${orgId}/recent?limit=500`);

  const filteredOurs = useMemo(() => {
    const q = debounced.toLowerCase();
    return (ours.data ?? []).filter((r) => {
      if (status !== "ALL" && r.status !== status) return false;
      if (!q) return true;
      return (
        r.patient?.name?.toLowerCase().includes(q) ||
        r.patient?.city?.toLowerCase().includes(q) ||
        String(r.id) === q.replace("#", "") ||
        prostheticLabel(t, r.patient?.disability_type).toLowerCase().includes(q)
      );
    });
  }, [ours.data, debounced, status, t]);

  const active = tab === "queue" ? queue : ours;
  const rows = tab === "queue" ? queue.data ?? [] : filteredOurs;

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t("org.nav.overview"), href: "/pages/dashboards/organization" }, { label: t("org.nav.requests") }]}
        title={t("org.requests.title")}
        description={t("org.requests.description")}
      />

      <Tabs
        idBase="requests"
        label={t("org.requests.tabsLabel")}
        value={tab}
        onChange={setTab}
        items={[
          { value: "queue", label: t("org.requests.tabQueue"), count: queue.data?.length },
          { value: "ours", label: t("org.requests.tabOurs"), count: ours.data?.length },
        ]}
      />

      <TabPanel idBase="requests" value={tab} className="pt-5">
        <p className="mb-4 text-sm text-ink-muted">
          {tab === "queue" ? t("org.requests.queueHelp") : t("org.requests.oursHelp")}
        </p>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="sm:max-w-sm sm:flex-1">
            <label htmlFor="req-search" className="sr-only">
              {t("org.requests.search")}
            </label>
            <Input
              id="req-search"
              type="search"
              leadingIcon={<Search />}
              placeholder={t("org.requests.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {tab === "ours" && (
            <div className="sm:w-56">
              <label htmlFor="req-status" className="sr-only">
                {t("org.requests.filterStatus")}
              </label>
              <Select id="req-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="ALL">{t("org.requests.allStatuses")}</option>
                {REQUEST_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(`status.request.${s}.label`)}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {active.loading ? t("common.loading") : t("org.requests.resultCount", { count: rows.length })}
        </p>

        {active.error ? (
          <div className="rounded-lg border border-line bg-white">
            <ErrorState onRetry={active.reload} />
          </div>
        ) : (
          <RequestTable
            rows={rows}
            loading={active.loading && !active.data}
            onView={setSelected}
            caption={tab === "queue" ? t("org.requests.tabQueue") : t("org.requests.tabOurs")}
          />
        )}
      </TabPanel>

      <RequestDetailDialog
        request={selected}
        orgId={orgId}
        open={selected !== null}
        onClose={() => setSelected(null)}
        onChanged={() => {
          queue.reload();
          ours.reload();
        }}
      />
    </>
  );
}
