import { fileURLToPath } from "url";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_URL } =
  process.env;

console.log("[cloudinary] raw env values before cloudinary.config():", {
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET
    ? `${CLOUDINARY_API_SECRET.slice(0, 4)}****${CLOUDINARY_API_SECRET.slice(-4)}`
    : undefined,
  CLOUDINARY_URL: CLOUDINARY_URL ? CLOUDINARY_URL.replace(/\/\/[^@]+@/, "//****:****@") : undefined,
});

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.warn(
    "[cloudinary] env vars are missing. File uploads will fail until they are set."
  );
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

console.log("[cloudinary] active config:", {
  cloud_name: cloudinary.config().cloud_name,
  api_key: cloudinary.config().api_key,
  api_secret: cloudinary.config().api_secret
    ? `${cloudinary.config().api_secret.slice(0, 4)}****${cloudinary.config().api_secret.slice(-4)}`
    : undefined,
});

export default cloudinary;
