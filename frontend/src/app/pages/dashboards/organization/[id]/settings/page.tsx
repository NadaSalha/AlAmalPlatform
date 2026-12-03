"use client";

import { useParams } from "next/navigation";
import { ExternalLink, FileCheck2, FileX2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import { isHttpUrl } from "@/lib/api";
import { organizationTypeLabel } from "@/lib/labels";
import type { Organization } from "@/types/organization";
import { PageHeader } from "@/components/ui/Navigation";
import { Card, CardBody, CardHeader, DescriptionList } from "@/components/ui/Card";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";

type Documents = { registrationUrl: string | null; licenseUrl: string | null };

export default function OrganizationProfilePage() {
  const { t, fmt } = useI18n();
  const { id } = useParams<{ id: string }>();
  const org = useApi<Organization>(`/api/organizations/${id}`);
  const docs = useApi<Documents>(`/api/organizations/${id}/documents`);
  const o = org.data;
  const address = o?.address ?? {};

  const documents = [
    { key: "registration", label: t("fields.registrationCertificate"), url: docs.data?.registrationUrl },
    { key: "license", label: t("fields.professionalLicense"), url: docs.data?.licenseUrl },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        breadcrumbs={[{ label: t("org.nav.overview"), href: "/pages/dashboards/organization" }, { label: t("org.nav.profile") }]}
        title={t("org.profile.title")}
        description={t("org.profile.description")}
      />

      {org.error ? (
        <Card>
          <ErrorState onRetry={org.reload} />
        </Card>
      ) : (
        <div className="space-y-6">
          <Card as="section" aria-labelledby="identity-title">
            <CardHeader id="identity-title" title={t("org.profile.identity")} />
            <CardBody>
              {org.loading && !o ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : (
                <DescriptionList
                  items={[
                    { label: t("fields.organizationName"), value: o?.name || "—" },
                    { label: t("fields.organizationType"), value: organizationTypeLabel(t, o?.type) },
                    { label: t("fields.organizationPhone"), value: o?.phone ? <span dir="ltr">{o.phone}</span> : "—" },
                    { label: t("org.profile.memberSince"), value: fmt.date(o?.created_at ?? o?.createdAt, "long") },
                  ]}
                />
              )}
            </CardBody>
          </Card>

          <Card as="section" aria-labelledby="address-title">
            <CardHeader id="address-title" title={t("onboarding.organization.address")} />
            <CardBody>
              {org.loading && !o ? (
                <Skeleton className="h-10 w-2/3" />
              ) : address.city || address.state || address.street ? (
                <DescriptionList
                  columns={3}
                  items={[
                    { label: t("fields.city"), value: address.city || "—" },
                    { label: t("fields.governorate"), value: address.state || "—" },
                    { label: t("fields.street"), value: address.street || "—" },
                  ]}
                />
              ) : (
                <p className="text-sm text-ink-muted">{t("org.profile.noAddress")}</p>
              )}
            </CardBody>
          </Card>

          <Card as="section" aria-labelledby="documents-title" id="documents">
            <CardHeader id="documents-title" title={t("onboarding.organization.documents")} description={t("org.profile.documentsNote")} />
            {docs.error ? (
              <ErrorState compact onRetry={docs.reload} />
            ) : (
              <ul className="divide-y divide-line">
                {documents.map((d) => (
                  <li key={d.key} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-3">
                      <span
                        className={
                          d.url
                            ? "flex size-10 items-center justify-center rounded-md bg-teal-50 text-teal-700"
                            : "flex size-10 items-center justify-center rounded-md bg-navy-50 text-ink-muted"
                        }
                      >
                        {d.url ? <FileCheck2 aria-hidden="true" className="size-5" /> : <FileX2 aria-hidden="true" className="size-5" />}
                      </span>
                      <div>
                        <p className="font-semibold text-navy-900">{d.label}</p>
                        {docs.loading && !docs.data ? (
                          <Skeleton className="mt-1 h-3 w-20" />
                        ) : d.url ? (
                          <Badge tone="success">{t("org.profile.onFile")}</Badge>
                        ) : (
                          <Badge tone="neutral">{t("org.profile.notProvided")}</Badge>
                        )}
                      </div>
                    </div>
                    {isHttpUrl(d.url) && (
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 self-start rounded-md border border-line-strong px-3.5 text-sm font-semibold text-navy-900 hover:bg-navy-50 sm:self-auto"
                      >
                        {t("org.profile.viewDocument")}
                        <ExternalLink aria-hidden="true" className="size-3.5" />
                        <span className="sr-only">({t("common.opensNewTab")})</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
