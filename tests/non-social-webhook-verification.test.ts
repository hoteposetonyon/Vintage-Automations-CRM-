import { createHash, createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { signedInboundProviderKey, verifyHubSpotWebhookSignature, verifyStripeWebhookSignature, verifyTypeformWebhookSignature } from "../lib/non-social-webhook-verification";

describe("non-social provider webhook verification", () => {
  it("accepts a current Stripe v1 signature and rejects tampered or stale callbacks", () => {
    const rawBody = '{"type":"payment_intent.succeeded"}';
    const secret = "whsec_test";
    const timestamp = 1_700_000_000;
    const signature = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`, "utf8").digest("hex");
    expect(verifyStripeWebhookSignature({ rawBody, receivedHeader: `t=${timestamp},v1=${signature}`, endpointSecret: secret, nowMs: timestamp * 1000 + 30_000 })).toEqual({ configured: true, valid: true });
    expect(verifyStripeWebhookSignature({ rawBody, receivedHeader: `t=${timestamp},v1=${signature}`, endpointSecret: secret, nowMs: timestamp * 1000 + 301_000 })).toEqual({ configured: true, valid: false, reason: "stale_timestamp" });
    expect(verifyStripeWebhookSignature({ rawBody, receivedHeader: `t=${timestamp},v1=wrong`, endpointSecret: secret, nowMs: timestamp * 1000 })).toEqual({ configured: true, valid: false, reason: "invalid_signature" });
  });

  it("uses Typeform's base64 HMAC signature over the unmodified payload", () => {
    const rawBody = '{"event_type":"form_response"}';
    const secret = "typeform-secret";
    const signature = `sha256=${createHmac("sha256", secret).update(rawBody, "utf8").digest("base64")}`;
    expect(verifyTypeformWebhookSignature({ rawBody, receivedHeader: signature, webhookSecret: secret })).toEqual({ configured: true, valid: true });
    expect(verifyTypeformWebhookSignature({ rawBody, receivedHeader: "sha256=wrong", webhookSecret: secret })).toEqual({ configured: true, valid: false, reason: "invalid_signature" });
  });

  it("validates HubSpot v1 CRM callback hashes and exposes only selected signature adapters", () => {
    const rawBody = '[{"subscriptionType":"contact.creation"}]';
    const secret = "hubspot-client-secret";
    const signature = createHash("sha256").update(`${secret}${rawBody}`, "utf8").digest("hex");
    expect(verifyHubSpotWebhookSignature({ rawBody, receivedHeader: signature, clientSecret: secret })).toEqual({ configured: true, valid: true });
    expect(verifyHubSpotWebhookSignature({ rawBody, receivedHeader: signature, clientSecret: "different-secret" })).toEqual({ configured: true, valid: false, reason: "invalid_signature" });
    expect(signedInboundProviderKey("stripe-api")).toBe("stripe-api");
    expect(signedInboundProviderKey("tally")).toBeNull();
  });
});
