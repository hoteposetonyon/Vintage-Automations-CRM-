import { createHmac, timingSafeEqual } from "node:crypto";

function equalDigest(expected: string, received: string) {
  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(received, "utf8");
  return expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
}

function hmacSha256(value: string, secret: string) {
  return createHmac("sha256", secret).update(value, "utf8").digest("hex");
}

/** Validates Meta's `sha256=<digest>` header against the exact received body. */
export function verifyMetaWebhookSignature(rawBody: string, receivedHeader: string | undefined, appSecret: string) {
  if (!appSecret || !receivedHeader?.startsWith("sha256=")) return false;
  return equalDigest(hmacSha256(rawBody, appSecret), receivedHeader.slice("sha256=".length));
}

/** Builds LinkedIn's required GET endpoint-validation response without exposing the client secret. */
export function createLinkedInWebhookChallenge(challengeCode: string | undefined, clientSecret: string) {
  if (!challengeCode || !clientSecret) return null;
  return {
    challengeCode,
    challengeResponse: hmacSha256(challengeCode, clientSecret),
  };
}

/** Validates LinkedIn's POST signature: HMAC-SHA256(`hmacsha256=` + raw body). */
export function verifyLinkedInWebhookSignature(rawBody: string, receivedHeader: string | undefined, clientSecret: string) {
  if (!clientSecret || !receivedHeader) return false;
  return equalDigest(hmacSha256(`hmacsha256=${rawBody}`, clientSecret), receivedHeader);
}

export type TikTokVerification = { valid: true; timestamp: number } | { valid: false; reason: "missing_signature" | "invalid_signature" | "stale_timestamp" };

/** Validates TikTok's `t=<unix seconds>,s=<digest>` signature and timestamp freshness. */
export function verifyTikTokWebhookSignature(input: { rawBody: string; receivedHeader?: string; clientSecret: string; nowMs?: number; maxAgeSeconds?: number }): TikTokVerification {
  if (!input.clientSecret || !input.receivedHeader) return { valid: false, reason: "missing_signature" };
  const fields = Object.fromEntries(input.receivedHeader.split(",").map((pair) => pair.trim().split("=", 2)).filter(([key, value]) => Boolean(key && value)));
  const timestamp = Number(fields.t);
  const receivedSignature = fields.s;
  if (!Number.isFinite(timestamp) || !receivedSignature) return { valid: false, reason: "invalid_signature" };
  const expectedSignature = hmacSha256(`${timestamp}.${input.rawBody}`, input.clientSecret);
  if (!equalDigest(expectedSignature, receivedSignature)) return { valid: false, reason: "invalid_signature" };
  const nowSeconds = Math.floor((input.nowMs ?? Date.now()) / 1000);
  if (Math.abs(nowSeconds - timestamp) > (input.maxAgeSeconds ?? 5 * 60)) return { valid: false, reason: "stale_timestamp" };
  return { valid: true, timestamp };
}
