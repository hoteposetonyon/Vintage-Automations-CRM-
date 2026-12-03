export type SocialDeliveryReadiness =
  | { allowed: true }
  | { allowed: false; reason: "account_missing"; missingPlatforms: string[] }
  | { allowed: false; reason: "provider_adapter_unavailable"; missingPlatforms: [] };

/**
 * External publishing is permitted only when every requested platform has a live publishing
 * account and an explicit server-side provider adapter. This guard deliberately has no path that
 * assumes a mobile client can hold a provider credential.
 */
export function evaluateSocialDeliveryReadiness(input: { requestedPlatforms: string[]; livePublishingPlatforms: string[]; providerAdapterEnabled: boolean }): SocialDeliveryReadiness {
  const missingPlatforms = input.requestedPlatforms.filter((platform) => !input.livePublishingPlatforms.includes(platform));
  if (missingPlatforms.length) return { allowed: false, reason: "account_missing", missingPlatforms };
  if (!input.providerAdapterEnabled) return { allowed: false, reason: "provider_adapter_unavailable", missingPlatforms: [] };
  return { allowed: true };
}
