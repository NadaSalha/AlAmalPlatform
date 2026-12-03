"use client";

import { useParams } from "next/navigation";
import CampaignForm from "@/app/components/organizations/campaigns/CampaignForm";
import { useI18n } from "@/i18n/I18nProvider";
import { PageHeader } from "@/components/ui/Navigation";
import { Card, CardBody } from "@/components/ui/Card";

/**
 * Full-page campaign creation. All required fields (title, description, goal,
 * dates, image) are validated on the client AND again by the backend.
 */
export default function NewCampaignPage() {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const listHref = `/pages/dashboards/organization/${id}/campaigns`;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        breadcrumbs={[
          { label: t("org.nav.overview"), href: "/pages/dashboards/organization" },
          { label: t("org.nav.campaigns"), href: listHref },
          { label: t("org.campaigns.newTitle") },
        ]}
        title={t("org.campaigns.newTitle")}
        description={t("org.campaigns.formDescription")}
      />
      <Card>
        <CardBody className="py-7">
          <CampaignForm orgId={Number(id)} mode="create" redirectTo={listHref} />
        </CardBody>
      </Card>
    </div>
  );
}
