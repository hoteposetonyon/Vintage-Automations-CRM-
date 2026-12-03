import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createLinkedInWebhookChallenge, verifyLinkedInWebhookSignature, verifyMetaWebhookSignature, verifyTikTokWebhookSignature } from "../lib/social-webhook-verification";

const hmac = (value: string, secret: string) => createHmac("sha256", secret).update(value, "utf8").digest("hex");

describe("social provider webhook verification", () => {
  it("accepts a Meta signature only when it signs the raw payload with the app secret", () => {
    const rawBody = '{"entry":[{"id":"page-1"}]}' as const;
    const secret = "meta-app-secret";
    expect(verifyMetaWebhookSignature(rawBody, `sha256=${hmac(rawBody, secret)}`, secret)).toBe(true);
    expect(verifyMetaWebhookSignature(rawBody, "sha256=wrong", secret)).toBe(false);
  });

  it("returns LinkedIn's HMAC challenge and validates its signed post body", () => {
    const secret = "linkedin-client-secret";
    const challenge = createLinkedInWebhookChallenge("challenge-code", secret);
    expect(challenge).toEqual({ challengeCode: "challenge-code", challengeResponse: hmac("challenge-code", secret) });
    const rawBody = '{"event":"lead"}' as const;
    expect(verifyLinkedInWebhookSignature(rawBody, hmac(`hmacsha256=${rawBody}`, secret), secret)).toBe(true);
    expect(verifyLinkedInWebhookSignature(rawBody, "invalid", secret)).toBe(false);
  });

  it("validates TikTok signatures and rejects stale replayable callbacks", () => {
    const secret = "tiktok-client-secret";
    const rawBody = '{"event":"comment"}' as const;
    const timestamp = 1_700_000_000;
    const signature = hmac(`${timestamp}.${rawBody}`, secret);
    expect(verifyTikTokWebhookSignature({ rawBody, receivedHeader: `t=${timestamp},s=${signature}`, clientSecret: secret, nowMs: timestamp * 1000 + 60_000 })).toEqual({ valid: true, timestamp });
    expect(verifyTikTokWebhookSignature({ rawBody, receivedHeader: `t=${timestamp},s=${signature}`, clientSecret: secret, nowMs: timestamp * 1000 + 301_000 })).toEqual({ valid: false, reason: "stale_timestamp" });
  });
});
