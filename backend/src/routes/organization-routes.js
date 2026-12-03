import { Router } from "express";
import {
  createOrgHandler,
  uploadOrgFile,
  getOrgByIdHandler,
  getOrgByUserHandler,
  getOrgDocumentsHandler,
} from "../controllers/organization-controller.js";
import { upload } from "../middlewares/upload.js";

const router = Router();

router.post("/upload", upload.single("file"), uploadOrgFile);
router.post("/", createOrgHandler);
router.get("/by-user/:userId", getOrgByUserHandler);

router.get("/:id", getOrgByIdHandler);
router.get("/:id/documents", getOrgDocumentsHandler);

export default router;
