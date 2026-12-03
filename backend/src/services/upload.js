import cloudinary from "../config/cloudinary.js";

/**
 * Upload a file buffer to Cloudinary.
 * @param {Express.Multer.File} file
 * @param {string} folder - e.g. "organizations", "campaigns", "patients"
 * @returns {Promise<{ url: string, publicId: string, key: string }>}
 */
export async function uploadFile(file, folder = "alamal") {
  if (!file?.buffer) {
    throw new Error("No file provided for upload");
  }

  const resourceType = file.mimetype?.startsWith("image/")
    ? "image"
    : "raw";

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `alamal/${folder}`,
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      },
      (error, uploaded) => {
        if (error) reject(error);
        else resolve(uploaded);
      }
    );
    stream.end(file.buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    // Keep `key` alias so existing clients that expect `{ url, key }` still work
    key: result.secure_url,
  };
}

/**
 * Resolve a stored file reference to a usable URL.
 * Cloudinary URLs are public, so keys that are already URLs are returned as-is.
 */
export function resolveFileUrl(storedValue) {
  if (!storedValue) return null;
  return storedValue;
}

/**
 * Extract Cloudinary public_id from a secure URL when possible.
 */
function extractPublicId(urlOrId) {
  if (!urlOrId) return null;

  // Already a public_id (no protocol)
  if (!/^https?:\/\//i.test(urlOrId)) {
    return urlOrId;
  }

  try {
    const pathname = new URL(urlOrId).pathname;
    // /<resource>/<type>/upload/v123/folder/name.ext  OR  /image/upload/folder/name.ext
    const match = pathname.match(/\/upload\/(?:v\d+\/)?(.+)$/);
    if (!match) return null;
    // Strip file extension for image resources; keep as-is for raw if needed
    return match[1].replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

/**
 * Delete a file from Cloudinary by URL or public_id.
 */
export async function deleteFile(urlOrPublicId) {
  const publicId = extractPublicId(urlOrPublicId);
  if (!publicId) {
    console.warn("Could not resolve Cloudinary public_id for delete:", urlOrPublicId);
    return;
  }

  try {
    // Try image first, then raw (documents)
    let result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });
    if (result?.result === "not found") {
      result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "raw",
      });
    }
    return result;
  } catch (err) {
    console.error("Cloudinary delete failed:", err);
    throw err;
  }
}

/** @deprecated Use deleteFile — kept for existing patient controller imports */
export const deleteReportFile = deleteFile;
