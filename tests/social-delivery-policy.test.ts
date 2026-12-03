import { describe, expect, it } from "vitest";
import { evaluateSocialDeliveryReadiness } from "../lib/social-delivery-policy";

describe("social delivery safety policy", () => {
  it("blocks delivery when a requested account is not live and publishing-enabled", () => {
    expect(evaluateSocialDeliveryReadiness({ requestedPlatforms: ["linkedin", "instagram"], livePublishingPlatforms: ["linkedin"], providerAdapterEnabled: true })).toEqual({ allowed: false, reason: "account_missing", missingPlatforms: ["instagram"] });
  });

  it("blocks delivery until a server-side provider adapter is explicitly enabled", () => {
    expect(evaluateSocialDeliveryReadiness({ requestedPlatforms: ["linkedin"], livePublishingPlatforms: ["linkedin"], providerAdapterEnabled: false })).toEqual({ allowed: false, reason: "provider_adapter_unavailable", missingPlatforms: [] });
  });

  it("permits only a fully connected and server-authorized publishing path", () => {
    expect(evaluateSocialDeliveryReadiness({ requestedPlatforms: ["linkedin"], livePublishingPlatforms: ["linkedin"], providerAdapterEnabled: true })).toEqual({ allowed: true });
  });
});
