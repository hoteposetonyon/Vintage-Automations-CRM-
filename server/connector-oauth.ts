import { createHash, randomBytes } from "node:crypto";

export type DirectOAuthProviderKey = "gmail" | "google-calendar" | "hubspot";

export type DirectOAuthProvider = {
  key: DirectOAuthProviderKey;
  label: string;
  provider: "google" | "hubspot";
  authorizationEndpoint: string;
  tokenEndpoint: string;
  scopes: string[];
  clientId: string;
  clientSecret: string;
};

export type ConnectorOAuthEnvironment = {
  googleClientId: string;
  googleClientSecret: string;
  hubSpotClientId: string;
  hubSpotClientSecret: string;
  redirectBaseUrl: string;
};

export function getDirectOAuthProvider(catalogKey: string, env: ConnectorOAuthEnvironment): DirectOAuthProvider | null {
  if (catalogKey === "gmail") return {
    key: "gmail", label: "Gmail", provider: "google", authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth", tokenEndpoint: "https://oauth2.googleapis.com/token",
    scopes: ["https://www.googleapis.com/auth/gmail.send"], clientId: env.googleClientId, clientSecret: env.googleClientSecret,
  };
  if (catalogKey === "google-calendar") return {
    key: "google-calendar", label: "Google Calendar", provider: "google", authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth", tokenEndpoint: "https://oauth2.googleapis.com/token",
    scopes: ["https://www.googleapis.com/auth/calendar.events"], clientId: env.googleClientId, clientSecret: env.googleClientSecret,
  };
  if (catalogKey === "hubspot") return {
    key: "hubspot", label: "HubSpot", provider: "hubspot", authorizationEndpoint: "https://app.hubspot.com/oauth/authorize", tokenEndpoint: "https://api.hubapi.com/oauth/v1/token",
    scopes: ["crm.objects.contacts.read", "crm.objects.contacts.write"], clientId: env.hubSpotClientId, clientSecret: env.hubSpotClientSecret,
  };
  return null;
}

export function getConnectorOAuthRedirectUri(catalogKey: string, env: ConnectorOAuthEnvironment) {
  const base = env.redirectBaseUrl.trim().replace(/\/$/, "");
  if (!/^https:\/\//i.test(base)) return "";
  return `${base}/api/connectors/oauth/${encodeURIComponent(catalogKey)}/callback`;
}

export function providerIsConfigured(provider: DirectOAuthProvider | null, redirectUri: string) {
  return Boolean(provider?.clientId.trim() && provider.clientSecret.trim() && redirectUri);
}

export function createOAuthState() {
  return randomBytes(32).toString("base64url");
}

export function hashOAuthState(state: string) {
  return createHash("sha256").update(state).digest("hex");
}

export function buildProviderAuthorizationUrl(provider: DirectOAuthProvider, redirectUri: string, state: string) {
  const url = new URL(provider.authorizationEndpoint);
  url.searchParams.set("client_id", provider.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", provider.scopes.join(" "));
  url.searchParams.set("state", state);
  if (provider.provider === "google") {
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
    url.searchParams.set("include_granted_scopes", "true");
  }
  return url.toString();
}

export function isSafeConnectorReturnUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" || url.protocol.startsWith("manus");
  } catch {
    return false;
  }
}

export function appendConnectorOAuthResult(returnUrl: string, input: { connector: string; result: "connected" | "cancelled" | "error" }) {
  const url = new URL(returnUrl);
  url.searchParams.set("connector", input.connector);
  url.searchParams.set("oauth", input.result);
  return url.toString();
}

export async function exchangeProviderAuthorizationCode(provider: DirectOAuthProvider, redirectUri: string, code: string) {
  const body = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri, client_id: provider.clientId, client_secret: provider.clientSecret });
  const response = await fetch(provider.tokenEndpoint, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const payload = await response.json().catch(() => ({})) as { access_token?: string; refresh_token?: string; expires_in?: number; scope?: string; token_type?: string; error?: string; error_description?: string };
  if (!response.ok || !payload.access_token) throw new Error(payload.error_description || payload.error || "The provider did not return an access token.");
  return payload;
}