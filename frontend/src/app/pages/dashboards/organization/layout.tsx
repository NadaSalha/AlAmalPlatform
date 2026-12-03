"use client";

import { useEffect, useMemo, useState } from "react";
import { Boxes, Building, ClipboardList, LayoutDashboard, Megaphone } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { organizationTypeLabel } from "@/lib/labels";
import { useI18n } from "@/i18n/I18nProvider";
import type { Organization } from "@/types/organization";
import { SidebarShell, type PortalNavItem } from "@/components/layout/PortalShell";
import { OrgContext } from "@/app/components/organizations/OrgContext";
import { LoadingBlock } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/Feedback";
import { ButtonLink } from "@/components/ui/Button";
import { AuthTopBar } from "@/components/layout/AuthFrame";

export default function OrganizationLayout({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [orgId, setOrgId] = useState<string | null>(null);
  const [resolving, setResolving] = useState(true);

  // orgId is stored at sign-in; recover it from the user id if it's missing.
  useEffect(() => {
    const stored = localStorage.getItem("orgId");
    if (stored) {
      setOrgId(stored);
      setResolving(false);
      return;
    }
    const userId = localStorage.getItem("id");
    if (!userId) {
      setResolving(false);
      return;
    }
    fetch(`${API_BASE}/api/organizations/by-user/${userId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((org) => {
        if (org?.id) {
          localStorage.setItem("orgId", String(org.id));
          setOrgId(String(org.id));
        }
      })
      .catch(() => {})
      .finally(() => setResolving(false));
  }, []);

  const { data: org, reload } = useApi<Organization>(orgId ? `/api/organizations/${orgId}` : null);

  const nav: PortalNavItem[] = useMemo(() => {
    const base = `/pages/dashboards/organization/${orgId}`;
    return [
      { href: "/pages/dashboards/organization", label: t("org.nav.overview"), icon: <LayoutDashboard />, exact: true },
      { href: `${base}/requests`, label: t("org.nav.requests"), icon: <ClipboardList /> },
      { href: `${base}/inventory`, label: t("org.nav.inventory"), icon: <Boxes /> },
      { href: `${base}/campaigns`, label: t("org.nav.campaigns"), icon: <Megaphone /> },
      { href: `${base}/settings`, label: t("org.nav.profile"), icon: <Building /> },
    ];
  }, [orgId, t]);

  if (resolving) {
    return <LoadingBlock label={t("org.loadingWorkspace")} className="min-h-dvh" />;
  }

  if (!orgId) {
    return (
      <div className="min-h-dvh bg-canvas">
        <AuthTopBar />
        <main id="main" className="flex items-center justify-center px-4 py-20">
          <div className="w-full max-w-lg rounded-xl border border-line bg-white">
            <EmptyState
              icon={<Building />}
              title={t("org.missingTitle")}
              description={t("org.missingBody")}
              action={
                <>
                  <ButtonLink href="/pages/forms/organizations">{t("org.missingRegister")}</ButtonLink>
                  <ButtonLink href="/pages/auth/login" variant="outline">
                    {t("nav.signIn")}
                  </ButtonLink>
                </>
              }
            />
          </div>
        </main>
      </div>
    );
  }

  const name = org?.name || t("org.fallbackName");
  return (
    <OrgContext.Provider value={{ orgId, org, reloadOrg: reload }}>
      <SidebarShell
        nav={nav}
        identity={{ name, subtitle: org?.type ? organizationTypeLabel(t, org.type) : undefined }}
        userName={name}
        userSubtitle={t("portal.organizationRole")}
      >
        {children}
      </SidebarShell>
    </OrgContext.Provider>
  );
}
