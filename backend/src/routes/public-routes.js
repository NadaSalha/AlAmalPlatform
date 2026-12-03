import { Router } from "express";
import prisma from "../config/db.js";
import { resolveFileUrl } from "../services/upload.js";

/**
 * Public, read-only endpoints for the marketing site.
 *
 * - No authentication (they expose only non-personal data).
 * - Campaigns: public fundraising information + organization name.
 * - Stats: aggregate counts only — never individual patient data.
 */
const router = Router();

const PUBLIC_CAMPAIGN_SELECT = {
  id: true,
  title: true,
  description: true,
  image: true,
  target_amount: true,
  collected_amount: true,
  start_date: true,
  end_date: true,
  status: true,
  organization: { select: { id: true, name: true, type: true } },
};

const withImageUrl = (c) => ({ ...c, image: resolveFileUrl(c.image) });

// GET /api/public/campaigns?limit=6  → active campaigns, newest first
router.get("/campaigns", async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 24);
    const campaigns = await prisma.campaigns.findMany({
      where: { status: "ACTIVE" },
      select: PUBLIC_CAMPAIGN_SELECT,
      orderBy: { id: "desc" },
      take: limit,
    });
    res.json(campaigns.map(withImageUrl));
  } catch (err) {
    console.error("[public] campaigns failed", err);
    res.status(500).json({ message: "Failed to load campaigns" });
  }
});

// GET /api/public/campaigns/:id → a single non-canceled campaign
router.get("/campaigns/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid campaign id" });
    }
    const campaign = await prisma.campaigns.findFirst({
      where: { id, NOT: { status: "CANCELED" } },
      select: PUBLIC_CAMPAIGN_SELECT,
    });
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    res.json(withImageUrl(campaign));
  } catch (err) {
    console.error("[public] campaign failed", err);
    res.status(500).json({ message: "Failed to load campaign" });
  }
});

// GET /api/public/stats → aggregate platform figures
router.get("/stats", async (_req, res) => {
  try {
    const [organizations, activeCampaigns, completedRequests, raised, donations] =
      await prisma.$transaction([
        prisma.organization.count(),
        prisma.campaigns.count({ where: { status: "ACTIVE" } }),
        prisma.request.count({ where: { status: "COMPLETED" } }),
        prisma.donations.aggregate({ _sum: { amount: true } }),
        prisma.donations.count(),
      ]);
    res.json({
      organizations,
      activeCampaigns,
      completedRequests,
      totalRaised: raised._sum.amount ?? 0,
      donations,
    });
  } catch (err) {
    console.error("[public] stats failed", err);
    res.status(500).json({ message: "Failed to load statistics" });
  }
});

export default router;
