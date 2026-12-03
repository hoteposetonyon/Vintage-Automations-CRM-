export const SOCIAL_ASSET_MAX_BYTES = 10 * 1024 * 1024;

const SOCIAL_ASSET_MIME_TYPES = new Set([
  "image/jpeg", "image/png", "image/webp", "image/gif",
  "video/mp4", "video/quicktime", "video/webm",
  "application/pdf",
]);

export function isSupportedSocialAssetMimeType(mimeType: string) {
  return SOCIAL_ASSET_MIME_TYPES.has(mimeType.toLowerCase().trim());
}

export function normalizeSocialAssetFileName(value: string) {
  const normalized = value.trim().replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
  return normalized.slice(0, 180) || "social-asset";
}

export function decodeSocialAssetBase64(base64: string) {
  const normalized = base64.replace(/\s/g, "");
  if (!normalized || normalized.length > Math.ceil(SOCIAL_ASSET_MAX_BYTES * 1.4) || !/^[A-Za-z0-9+/]+={0,2}$/.test(normalized)) throw new Error("The selected media file is invalid or exceeds the 10 MB workspace limit.");
  const bytes = Buffer.from(normalized, "base64");
  if (!bytes.length || bytes.length > SOCIAL_ASSET_MAX_BYTES) throw new Error("The selected media file exceeds the 10 MB workspace limit.");
  return bytes;
}
