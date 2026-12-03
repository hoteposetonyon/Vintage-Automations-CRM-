import type { Express } from "express";
import { appendConnectorOAuthResult, exchangeProviderAuthorizationCode, getConnectorOAuthRedirectUri, getDirectOAuthProvider, type DirectOAuthProviderKey } from "./connector-oauth";
import { ENV } from "./_core/env";
import { completeCRMConnectorOAuth, consumeCRMConnectorOAuthState } from "./db";

const supportedKeys = new Set<DirectOAuthProviderKey>(["gmail", "google-calendar", "hubspot"]);
const environment = () => ({ googleClientId: ENV.googleOAuthClientId, googleClientSecret: ENV.googleOAuthClientSecret, hubSpotClientId: ENV.hubSpotClientId, hubSpotClientSecret: ENV.hubSpotClientSecret, redirectBaseUrl: ENV.connectorOAuthRedirectBaseUrl });

function resultPage(title: string, detail: string) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${title}</title><style>body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;background:#f7f7fa;color:#1a1a2e;padding:36px;line-height:1.45}main{max-width:440px;margin:auto;background:#fff;padding:24px;border-radius:18px;border:1px solid #e2e8f0}h1{font-size:22px}p{color:#64748b}</style></head><body><main><h1>${title}</h1><p>${detail}</p><p>You can return to Vintage Automations.</p></main></body></html>`;
}

export function registerConnectorOAuthRoutes(app: Express) {
  app.get("/api/connectors/oauth/:catalogKey/callback", async (req, res) => {
    const catalogKey = req.params.catalogKey as DirectOAuthProviderKey;
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const providerError = typeof req.query.error === "string" ? req.query.error : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";
    let returnUrl = "";
    try {
      if (!supportedKeys.has(catalogKey) || !state) throw new Error("The provider authorization response is incomplete.");
      const stateRecord = await consumeCRMConnectorOAuthState(catalogKey, state);
      returnUrl = stateRecord.returnUrl;
      if (providerError) {
        res.redirect(appendConnectorOAuthResult(returnUrl, { connector: catalogKey, result: "cancelled" }));
        return;
      }
      if (!code) throw new Error("The provider did not return an authorization code.");
      const provider = getDirectOAuthProvider(catalogKey, environment());
      const redirectUri = getConnectorOAuthRedirectUri(catalogKey, environment());
      if (!provider || !redirectUri) throw new Error("Provider OAuth is not configured on the server.");
      const token = await exchangeProviderAuthorizationCode(provider, redirectUri, code);
      const accessToken = token.access_token;
      if (!accessToken) throw new Error("The provider did not return an access token.");
      await completeCRMConnectorOAuth({ stateRecord, providerKey: catalogKey, token: { ...token, access_token: accessToken } });
      res.redirect(appendConnectorOAuthResult(returnUrl, { connector: catalogKey, result: "connected" }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Connector authorization could not be completed.";
      if (returnUrl) { res.redirect(appendConnectorOAuthResult(returnUrl, { connector: catalogKey, result: "error" })); return; }
      res.status(400).send(resultPage("Connection could not be completed", message));
    }
  });
}
