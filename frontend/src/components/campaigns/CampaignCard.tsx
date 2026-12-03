"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Building2, HeartHandshake } from "lucide-react";
import { cn } from "@/lib/cn";
import { isHttpUrl } from "@/lib/api";
import { fundingPercent } from "@/lib/labels";
import { useI18n } from "@/i18n/I18nProvider";
import { ProgressBar, Skeleton } from "@/components/ui/Feedback";
import { CampaignStatusBadge } from "@/components/ui/Badge";
import type { CampaignSummary } from "@/types/campaign";

/** Campaign image with a calm, branded placeholder when no valid URL exists. */
export function CampaignImage({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!isHttpUrl(src) || failed) {
    return (
      <div
        className={cn("flex h-full w-full items-center justify-center bg-ivory text-navy-700/50", className)}
        role="img"
        aria-label={alt}
      >
        <HeartHandshake className="size-10" aria-hidden="true" />
      </div>
    );
  }
  // Uploaded images are already served by Cloudinary's CDN, so they bypass the
  // Next.js optimizer (avoids a slow double fetch through the app server).
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}

/** Funding summary: raised / goal / percent + accessible progress bar. */
export function FundingProgress({
  collected,
  target,
  size = "md",
}: {
  collected: number;
  target: number;
  size?: "sm" | "md";
}) {
  const { t, fmt } = useI18n();
  const pct = fundingPercent(collected, target);
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className={cn("tabular font-bold text-navy-900", size === "md" ? "text-lg" : "text-base")}>
          {fmt.currency(collected)}
          <span className="ms-1.5 text-sm font-medium text-ink-muted">
            {t("campaigns.ofGoal", { goal: fmt.currency(target) })}
          </span>
        </p>
        <p className="tabular text-sm font-semibold text-teal-700">{fmt.percent(pct / 100)}</p>
      </div>
      <ProgressBar
        value={pct}
        size={size === "md" ? "md" : "sm"}
        label={t("campaigns.fundingProgress")}
        valueText={t("campaigns.fundingValueText", {
          percent: fmt.percent(pct / 100),
          raised: fmt.currency(collected),
          goal: fmt.currency(target),
        })}
      />
    </div>
  );
}

export function CampaignCard({
  campaign,
  href,
  action,
  showStatus = false,
  headingLevel = "h3",
}: {
  campaign: CampaignSummary;
  href: string;
  /** Optional extra action (e.g. "Donate") rendered next to the details link. */
  action?: React.ReactNode;
  showStatus?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const { t } = useI18n();
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white shadow-xs transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden bg-ivory">
        <CampaignImage
          src={campaign.image}
          alt=""
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover:scale-[1.02]"
        />
        {showStatus && (
          <div className="absolute start-3 top-3">
            <CampaignStatusBadge status={campaign.status} className="shadow-xs" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {campaign.organization?.name && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-700">
            <Building2 aria-hidden="true" className="size-3.5" />
            <span className="truncate">{campaign.organization.name}</span>
          </p>
        )}
        <Heading className="mt-2 text-lg font-bold leading-snug text-navy-900">
          <Link href={href} className="rounded-sm after:absolute after:inset-0 focus-visible:outline-none group-has-[a:focus-visible]:underline">
            {campaign.title}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">{campaign.description}</p>
        <div className="mt-auto pt-5">
          <FundingProgress collected={campaign.collected_amount} target={campaign.target_amount} size="sm" />
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
            <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 group-hover:text-teal-700">
              {t("campaigns.viewDetails")}
              <ArrowRight className="flip-rtl size-4" />
            </span>
            {/* Sits above the full-card link overlay so it stays clickable. */}
            {action && <div className="relative z-10">{action}</div>}
          </div>
        </div>
      </div>
    </article>
  );
}

export function CampaignCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white" aria-hidden="true">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="mt-6 h-2 w-full" />
      </div>
    </div>
  );
}
