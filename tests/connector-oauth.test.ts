import { describe, expect, it } from "vitest";
import { appendConnectorOAuthResult, buildProviderAuthorizationUrl, getConnectorOAuthRedirectUri, getDirectOAuthProvider, hashOAuthState, isSafeConnectorReturnUrl, providerIsConfigured } from "../server/connector-oauth";

const environment = { googleClientId: "google-client", googleClientSecret: "google-secret", hubSpotClientId: "hubspot-client", hubSpotClientSecret: "hubspot-secret", redirectBaseUrl: "https://api.vintage.example" };

describe("connector OAuth handoff", () => {
  it("creates a state-bound Gmail authorization URL with an exact HTTPS callback", () => {
    const provider = getDirectOAuthProvider("gmail", environment)!;
    const redirectUri = getConnectorOAuthRedirectUri("gmail", environment);
    const url = new URL(buildProviderAuthorizationUrl(provider, redirectUri, "signed-state"));
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("redirect_uri")).toBe("https://api.vintage.example/api/connectors/oauth/gmail/callback");
    expect(url.searchParams.get("state")).toBe("signed-state");
    expect(url.searchParams.get("scope")).toContain("gmail.send");
  });

  it("keeps unsupported connectors out of the direct OAuth path", () => {
    expect(getDirectOAuthProvider("whatsapp-cloud-api", environment)).toBeNull();
    expect(providerIsConfigured(getDirectOAuthProvider("hubspot", { ...environment, hubSpotClientSecret: "" }), "https://api.vintage.example/callback")).toBe(false);
  });

  it("does not store raw state and returns only a connection outcome to the app", () => {
    expect(hashOAuthState("raw-one-time-state")).not.toContain("raw-one-time-state");
    expect(isSafeConnectorReturnUrl("manus123://connectors")).toBe(true);
    expect(isSafeConnectorReturnUrl("not a URL")).toBe(false);
    expect(appendConnectorOAuthResult("manus123://connectors", { connector: "gmail", result: "connected" })).toContain("oauth=connected");
  });

  it.skipIf(!process.env.GOOGLE_OAUTH_CLIENT_ID || !process.env.GOOGLE_OAUTH_CLIENT_SECRET)("accepts the securely configured Google OAuth client credentials", async () => {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_OAUTH_CLIENT_ID!,
        client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET ?? "test-google-secret",
        grant_type: "authorization_code",
        code: "credential-validation-probe",
        redirect_uri: "https://3000-ikxgg6vkhqw6crz98mqf1-418e6e26.us4.manus.computer/api/connectors/oauth/gmail/callback",
      }),
    });
    const payload = await response.json() as { error?: string };
    expect(response.status).toBe(400);
    expect(payload.error).not.toBe("invalid_client");
  });
});