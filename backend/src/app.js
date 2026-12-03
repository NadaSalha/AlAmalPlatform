import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { readFileSync } from "fs";
import otpRoutes from "./routes/otpRoutes.js";
import roleRouter from "./routes/roleRouter.js";
import donorRoutes from "./routes/donorRoutes.js";
import organizationRoutes from "./routes/organization-routes.js";
import { errorHandler } from "./middlewares/error.js";
import patientRoutes from "./routes/PatientRoutes.js";
import campaignRoutes from "./routes/campaign-routes.js";
import authRoutes from "./routes/authRoutes.js";
const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_BASE_URL,
    credentials: true,
  })
);
import requestRoutes from "./routes/request-routes.js";
import prostheticRouter from "./routes/prosthetic_routes.js";
import publicRoutes from "./routes/public-routes.js";

dotenv.config();

app.use(express.json());
app.use(cookieParser());

app.use("/uploads", express.static("uploads"));

// Root: shows that this is the backend and lists its API (from backend/api.json)
const apiInfo = JSON.parse(
  readFileSync(new URL("../api.json", import.meta.url), "utf8")
);
app.get("/", (_req, res) => {
  res.json({ status: "ok", message: "AlAmal Platform backend is running", ...apiInfo });
});

app.use("/api/organizations", organizationRoutes);

app.use("/api/otp", otpRoutes);

app.use("/api/roles", roleRouter);

app.use("/api/donor", donorRoutes);

app.use("/api/logout", authRoutes);

app.use("/api/patient", patientRoutes);

app.use("/api/requests", requestRoutes);
app.use("/api/prosthetics", prostheticRouter);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/public", publicRoutes);

app.use(errorHandler);
export default app;
