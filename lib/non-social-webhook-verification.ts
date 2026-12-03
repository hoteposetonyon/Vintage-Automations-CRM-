import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SIGNED_INBOUND_PROVIDER_KEYS = ["stripe", "stripe-api", "typeform", "hubspot"] as const;
export type SignedInboundProviderKey = (typeof SIGNED_INBOUND_PROVIDER_KEYS)[number];

export type ProviderVerification =
  | { configured: false; valid: false; reason: "missing_provider_secret" }
  | { configured: true; valid: true }
  | { configured: true; valid: false; reason: "missing_signature" | "invalid_signature" | "stale_timestamp" };

function secureEqual(left: string, right: string) {
  const leftBytes = Buffer.from(left, "utf8");
  const rightBytes = Buffer.from(right, "utf8");
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

function stripeSignatureParts(header?: string) {
  const parts = new Map((header ?? "").split(",").map((part) => part.split("=", 2)).filter((part): part is [string, string] => Boolean(part[0] && part[1])));
  return { timestamp: Number(parts.get("t")), signatures: (header ?? "").split(",").filter((part) => part.startsWith("v1=")).map((part) => part.slice(3)) };
}

export function verifyStripeWebhookSignature(input: { rawBody: string; receivedHeader?: string; endpointSecret: string; nowMs?: number }): ProviderVerification {
  if (!input.endpointSecret) return { configured: false, valid: false, reason: "missing_provider_secret" };
  const { timestamp, signatures } = stripeSignatureParts(input.receivedHeader);
  if (!timestamp || signatures.length === 0) return { configured: true, valid: false, reason: "missing_signature" };
  if (Math.abs((input.nowMs ?? Date.now()) - timestamp * 1000) > 300_000) return { configured: true, valid: false, reason: "stale_timestamp" };
  const expected = createHmac("sha256", input.endpointSecret).update(`${timestamp}.${input.rawBody}`, "utf8").digest("hex");
  return signatures.some((signature) => secureEqual(signature, expected)) ? { configured: true, valid: true } : { configured: true, valid: false, reason: "invalid_signature" };
}

export function verifyTypeformWebhookSignature(input: { rawBody: string; receivedHeader?: string; webhookSecret: string }): ProviderVerification {
  if (!input.webhookSecret) return { configured: false, valid: false, reason: "missing_provider_secret" };
  if (!input.receivedHeader) return { configured: true, valid: false, reason: "missing_signature" };
  const expected = `sha256=${createHmac("sha256", input.webhookSecret).update(input.rawBody, "utf8").digest("base64")}`;
  return secureEqual(input.receivedHeader, expected) ? { configured: true, valid: true } : { configured: true, valid: false, reason: "invalid_signature" };
}

/** HubSpot v1 CRM webhook validation uses SHA-256 over the client secret concatenated with the original body. */
export function verifyHubSpotWebhookSignature(input: { rawBody: string; receivedHeader?: string; clientSecret: string }): ProviderVerification {
  if (!input.clientSecret) return { configured: false, valid: false, reason: "missing_provider_secret" };
  if (!input.receivedHeader) return { configured: true, valid: false, reason: "missing_signature" };
  const expected = createHash("sha256").update(`${input.clientSecret}${input.rawBody}`, "utf8").digest("hex");
  return secureEqual(input.receivedHeader, expected) ? { configured: true, valid: true } : { configured: true, valid: false, reason: "invalid_signature" };
}

export function signedInboundProviderKey(providerKey: string): SignedInboundProviderKey | null {
  return (SIGNED_INBOUND_PROVIDER_KEYS as readonly string[]).includes(providerKey) ? providerKey as SignedInboundProviderKey : null;
}
