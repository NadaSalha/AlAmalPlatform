import {

  getRecentCampaigns,

  createCampaign,

  updateCampaign,

  deleteCampaign,

  getRecentCampaignsByOrg,

  getActiveCampaignsByOrg,

} from "../services/campaign-service.js";



import { uploadFile, resolveFileUrl } from "../services/upload.js";



export const uploadCampaignFile = async (req, res) => {

  try {

    if (!req.file) {

      return res.status(400).json({ message: "No file provided" });

    }



    const result = await uploadFile(req.file, "campaigns");

    res.json({ url: result.url, key: result.key, publicId: result.publicId });

  } catch (err) {

    console.error(err);

    res.status(500).json({ message: "Failed to upload file" });

  }

};



export const getRecentCampaignsHandler = async (req, res) => {

  try {

    const { id } = req.params;

    const { limit } = req.query;

    const items = await getRecentCampaignsByOrg(id, limit ?? 5);

    res.json(items);

  } catch (err) {

    console.error("getRecentCampaignsHandler error:", err);

    res.status(500).json({ message: "Internal server error" });

  }

};



export async function getActiveCampaignsHandler(req, res) {

  try {

    const orgId = req.params.id;

    const limit = parseInt(req.query.limit) || 3;



    const campaigns = await getActiveCampaignsByOrg(orgId, limit);



    const withUrls = campaigns.map((c) => ({

      ...c,

      imageUrl: resolveFileUrl(c.image),

    }));



    res.json(withUrls);

  } catch (err) {

    console.error("Error fetching active campaigns:", err);

    res.status(500).json({ message: "خطأ في استرجاع الحملات" });

  }

}

export const getCampaignsHandler = async (req, res) => {

  try {

    const orgId = req.params.orgId;

    console.log("req.params", req.params);



    const campaigns = await getRecentCampaigns(orgId);



    const campaignsWithUrls = campaigns.map((c) => ({

      ...c,

      imageUrl: resolveFileUrl(c.image),

    }));



    res.json(campaignsWithUrls);

  } catch (err) {

    console.error("❌ Error fetching campaigns:", err);

    res.status(500).json({ message: "خطأ في جلب الحملات" });

  }

};



export const createCampaignHandler = async (req, res) => {

  try {

    // `req.body` is already validated + normalized by the `validate` middleware
    // (target_amount/org_id are numbers, collected_amount defaults to 0,
    // status defaults to "ACTIVE"). Never trust raw body spread here.
    const newCampaign = await createCampaign(req.body);

    console.log("[Campaign:create] created", {
      campaignId: newCampaign.id,
      orgId: req.body.org_id,
      title: req.body.title,
    });

    res.status(201).json(newCampaign);

  } catch (err) {

    console.error("[Campaign:create] failed", {
      orgId: req.body?.org_id,
      title: req.body?.title,
      message: err.message,
      prismaCode: err.code ?? null,
    });

    res.status(500).json({ message: "Failed to create campaign" });

  }

};

export const updateCampaignHandler = async (req, res) => {

  try {

    const id = req.params.id;

    // Only validated fields reach the service; no partial/raw body is written.
    const updated = await updateCampaign(id, req.body);

    console.log("[Campaign:update] updated", { campaignId: id, fields: Object.keys(req.body) });

    res.json(updated);

  } catch (err) {

    console.error("[Campaign:update] failed", {
      campaignId: req.params.id,
      message: err.message,
      prismaCode: err.code ?? null,
    });

    res.status(500).json({ message: "Failed to update campaign" });

  }

};



export const deleteCampaignHandler = async (req, res) => {

  try {

    const id = req.params.id;

    await deleteCampaign(id);

    res.json({ message: "Deleted successfully" });

  } catch (err) {

    console.error(err);

    res.status(500).json({ message: "Failed to delete campaign" });

  }

};

