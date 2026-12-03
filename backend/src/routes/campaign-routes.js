import { Router } from "express";
import {
  getCampaignsHandler,
  createCampaignHandler,
  updateCampaignHandler,
  deleteCampaignHandler,
  getRecentCampaignsHandler,
  getActiveCampaignsHandler,
  uploadCampaignFile,
} from "../controllers/campaign-controller.js";
import { upload } from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import {
  createCampaignSchema,
  updateCampaignSchema,
} from "../validation/campaign.js";

const router = Router();

router.post("/upload", upload.single("file"), uploadCampaignFile);

router.get("/:orgId", getCampaignsHandler);
router.get("/:id/recent/campaigns", getRecentCampaignsHandler);
router.get("/:id/active/campaigns", getActiveCampaignsHandler);

// Strict validation at the API layer: incomplete/malformed campaigns are
// rejected BEFORE touching the database.
router.post("/", validate(createCampaignSchema), createCampaignHandler);
router.put("/:id", validate(updateCampaignSchema), updateCampaignHandler);
router.delete("/:id", deleteCampaignHandler);

export default router;
