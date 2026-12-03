export const SOCIAL_PROVIDER_KEYS = [
  "facebook",
  "instagram",
  "linkedin",
  "x",
  "tiktok",
  "youtube",
  "pinterest",
  "threads",
] as const;

export type SocialProviderKey = (typeof SOCIAL_PROVIDER_KEYS)[number];
export type SocialContentFormat = "text" | "image" | "carousel" | "video" | "story" | "reel" | "short";

export type SocialProviderProfile = {
  key: SocialProviderKey;
  label: string;
  connectorKeys: string[];
  supportsPublishing: boolean;
  supportsWebhooks: boolean;
  supportsReporting: boolean;
  supportedFormats: SocialContentFormat[];
  maximumAssets: number;
  previewLimit: number;
  webhookVerification: "meta_hmac" | "linkedin_challenge" | "tiktok_signature" | "provider_secret" | "not_configured";
  activationNote: string;
};

/**
 * A capability declaration, not a claim that credentials are already available. Every provider
 * remains inactive until its server-side installation and verified adapter are enabled.
 */
export const SOCIAL_PROVIDER_PROFILES: Record<SocialProviderKey, SocialProviderProfile> = {
  facebook: {
    key: "facebook", label: "Facebook", connectorKeys: ["facebook-pages", "meta-ads-manager"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["text", "image", "carousel", "video", "story", "reel"], maximumAssets: 10, previewLimit: 63_206, webhookVerification: "meta_hmac",
    activationNote: "A Meta app, Page permissions, and signed callback verification are required before Facebook publishing or inbox events can be enabled.",
  },
  instagram: {
    key: "instagram", label: "Instagram", connectorKeys: ["instagram"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["image", "carousel", "video", "story", "reel"], maximumAssets: 10, previewLimit: 2_200, webhookVerification: "meta_hmac",
    activationNote: "An Instagram professional account connected through Meta is required before publishing, inbox events, or insights can be enabled.",
  },
  linkedin: {
    key: "linkedin", label: "LinkedIn", connectorKeys: ["linkedin"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["text", "image", "carousel", "video"], maximumAssets: 9, previewLimit: 3_000, webhookVerification: "linkedin_challenge",
    activationNote: "LinkedIn authorization and periodic HMAC callback validation are required before organization publishing or webhook events can be enabled.",
  },
  x: {
    key: "x", label: "X", connectorKeys: ["x-twitter"], supportsPublishing: true, supportsWebhooks: false, supportsReporting: true,
    supportedFormats: ["text", "image", "video"], maximumAssets: 4, previewLimit: 280, webhookVerification: "not_configured",
    activationNote: "An approved X developer integration is required before publishing or reporting can be enabled.",
  },
  tiktok: {
    key: "tiktok", label: "TikTok", connectorKeys: ["tiktok-for-business"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["video"], maximumAssets: 1, previewLimit: 2_200, webhookVerification: "tiktok_signature",
    activationNote: "A TikTok developer application, authorized creator scope, HTTPS callback, and idempotent event handling are required before activation.",
  },
  youtube: {
    key: "youtube", label: "YouTube", connectorKeys: ["youtube"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["video", "short"], maximumAssets: 1, previewLimit: 5_000, webhookVerification: "provider_secret",
    activationNote: "A Google-authorized YouTube channel and verified callback configuration are required before upload, comments, or analytics are enabled.",
  },
  pinterest: {
    key: "pinterest", label: "Pinterest", connectorKeys: ["pinterest"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["image", "video", "carousel"], maximumAssets: 5, previewLimit: 500, webhookVerification: "provider_secret",
    activationNote: "Pinterest app authorization and validated webhook configuration are required before Pins or performance data are enabled.",
  },
  threads: {
    key: "threads", label: "Threads", connectorKeys: ["threads"], supportsPublishing: true, supportsWebhooks: false, supportsReporting: true,
    supportedFormats: ["text", "image", "video", "carousel"], maximumAssets: 10, previewLimit: 500, webhookVerification: "not_configured",
    activationNote: "A Threads API authorization must be configured before publishing or reporting is enabled.",
  },
};

export function getSocialProviderProfile(platform: string): SocialProviderProfile | undefined {
  return SOCIAL_PROVIDER_PROFILES[platform as SocialProviderKey];
}

export function getSocialProviderForConnector(connectorKey: string): SocialProviderProfile | undefined {
  return Object.values(SOCIAL_PROVIDER_PROFILES).find((profile) => profile.connectorKeys.includes(connectorKey));
}

export function getSocialPreviewIssue(input: { platform: string; body: string; format: string; assetCount: number }) {
  const profile = getSocialProviderProfile(input.platform);
  if (!profile) return "This platform is not in the supported social provider registry.";
  if (!profile.supportedFormats.includes(input.format as SocialContentFormat)) return `${profile.label} does not support this selected content format in the current adapter profile.`;
  if (input.assetCount > profile.maximumAssets) return `${profile.label} allows up to ${profile.maximumAssets} assets in this workflow.`;
  if (input.body.trim().length > profile.previewLimit) return `${profile.label} content should be no longer than ${profile.previewLimit.toLocaleString()} characters.`;
  return null;
}
