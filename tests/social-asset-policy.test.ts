import { describe, expect, it } from "vitest";
import { decodeSocialAssetBase64, isSupportedSocialAssetMimeType, normalizeSocialAssetFileName } from "../lib/social-asset-policy";

describe("social asset upload policy", () => {
  it("accepts supported social image and video formats but blocks executable content", () => {
    expect(isSupportedSocialAssetMimeType("image/png")).toBe(true);
    expect(isSupportedSocialAssetMimeType("video/mp4")).toBe(true);
    expect(isSupportedSocialAssetMimeType("application/x-msdownload")).toBe(false);
  });

  it("normalizes a filename to avoid unsafe storage-key characters", () => {
    expect(normalizeSocialAssetFileName("  launch / creative #1.png  ")).toBe("launch-creative-1.png");
    expect(normalizeSocialAssetFileName("   ")).toBe("social-asset");
  });

  it("decodes valid upload bytes and rejects invalid base64 payloads", () => {
    expect(decodeSocialAssetBase64("aGVsbG8=").toString("utf8")).toBe("hello");
    expect(() => decodeSocialAssetBase64("not valid %%%")).toThrow("invalid");
  });
});
