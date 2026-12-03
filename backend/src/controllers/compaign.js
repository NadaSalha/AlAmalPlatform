import { getAllCampaigns } from "../services/displayCampaign.js";
import { resolveFileUrl } from "../services/upload.js";

export const getCampaigns = async (req, res, next) => {
  try {
    const campaigns = await getAllCampaigns();
    const campaignsWithUrls = campaigns.map((c) => ({
      ...c,
      image: resolveFileUrl(c.image),
    }));

    res.status(200).json(campaignsWithUrls);
  } catch (err) {
    console.error("Error fetching campaigns:", err);
    next(err);
  }
};
