import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { startAutomationWorker } from "../automation-worker";
import { getSocialProviderForConnector } from "../../lib/social-provider-profiles";
import { mapSocialProviderInboundEvent } from "../../lib/social-provider-event-mapper";
import { createLinkedInWebhookChallenge, verifyLinkedInWebhookSignature, verifyMetaWebhookSignature, verifyTikTokWebhookSignature } from "../../lib/social-webhook-verification";
import { signedInboundProviderKey, verifyHubSpotWebhookSignature, verifyStripeWebhookSignature, verifyTypeformWebhookSignature } from "../../lib/non-social-webhook-verification";
import { ENV } from "./env";
import { registerConnectorOAuthRoutes } from "../connector-oauth-routes";

type RawBodyRequest = express.Request & { rawBody?: Buffer };

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => server.close(() => resolve(true)));
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

function configureCors(app: express.Express) {
  const allowedOrigins = new Set(
    (process.env.CORS_ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim().replace(/\/$/, ""))
      .filter(Boolean),
  );

  // Local development origins are opt-in defaults only outside production.
  if (process.env.NODE_ENV !== "production") {
    allowedOrigins.add("http://localhost:8081");
    allowedOrigins.add("http://127.0.0.1:8081");
    allowedOrigins.add("http://localhost:19006");
  }

  app.use((req, res, next) => {
    const origin = req.header("Origin");
    if (origin) {
      const normalizedOrigin = origin.replace(/\/$/, "");
      if (!allowedOrigins.has(normalizedOrigin)) {
        res.status(403).json({ error: "Origin is not allowed" });
        return;
      }
      res.setHeader("Access-Control-Allow-Origin", normalizedOrigin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.vary("Origin");
    }

    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Vintage-Webhook-Secret, X-Vintage-Event, Stripe-Signature, Typeform-Signature, X-HubSpot-Signature",
    );
    res.setHeader("Access-Control-Max-Age", "600");

    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  });
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  configureCors(app);
  app.use(express.json({
    limit: "10mb",
    verify: (req, _res, buffer) => { (req as RawBodyRequest).rawBody = Buffer.from(buffer); },
  }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);
  registerConnectorOAuthRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  app.get("/api/crm/webhooks/:endpointKey", async (req, res) => {
    try {
      const database = await import("../db");
      const context = await database.getCRMWebhookEndpointContext(req.params.endpointKey);
      const socialProvider = getSocialProviderForConnector(context.providerKey);
      if (socialProvider?.key === "linkedin") {
        const challenge = createLinkedInWebhookChallenge(
          typeof req.query.challengeCode === "string" ? req.query.challengeCode : undefined,
          ENV.linkedInClientSecret,
        );
        if (!challenge) throw new Error("LinkedIn webhook validation is not configured on the server");
        res.status(200).json(challenge);
        return;
      }
      if (["facebook", "instagram"].includes(socialProvider?.key ?? "")) {
        const mode = typeof req.query["hub.mode"] === "string" ? req.query["hub.mode"] : "";
        const token = typeof req.query["hub.verify_token"] === "string" ? req.query["hub.verify_token"] : "";
        const challenge = typeof req.query["hub.challenge"] === "string" ? req.query["hub.challenge"] : "";
        if (mode === "subscribe" && challenge && ENV.metaWebhookVerifyToken && token === ENV.metaWebhookVerifyToken) {
          res.status(200).send(challenge);
          return;
        }
      }
      res.status(404).json({ ok: false, error: "This provider does not use a GET webhook verification route." });
    } catch {
      res.status(400).json({ ok: false, error: "Webhook verification failed" });
    }
  });

  app.post("/api/crm/webhooks/:endpointKey", async (req, res) => {
    const headerEvent = req.header("x-vintage-event");
    const body = req.body as Record<string, unknown> | undefined;
    const bodyEvent = typeof body?.type === "string" ? body.type : typeof body?.event === "string" ? body.event : undefined;
    try {
      const database = await import("../db");
      const context = await database.getCRMWebhookEndpointContext(req.params.endpointKey);
      const socialProvider = getSocialProviderForConnector(context.providerKey);
      const signedProvider = signedInboundProviderKey(context.providerKey);
      const rawBody = (req as RawBodyRequest).rawBody?.toString("utf8") ?? JSON.stringify(req.body ?? {});
      let providerVerified = false;
      if (socialProvider?.key === "facebook" || socialProvider?.key === "instagram") {
        providerVerified = verifyMetaWebhookSignature(rawBody, req.header("x-hub-signature-256") ?? undefined, ENV.metaWebhookAppSecret);
      } else if (socialProvider?.key === "linkedin") {
        providerVerified = verifyLinkedInWebhookSignature(rawBody, req.header("x-li-signature") ?? undefined, ENV.linkedInClientSecret);
      } else if (socialProvider?.key === "tiktok") {
        providerVerified = verifyTikTokWebhookSignature({ rawBody, receivedHeader: req.header("tiktok-signature") ?? undefined, clientSecret: ENV.tikTokClientSecret }).valid;
      } else if (signedProvider === "stripe" || signedProvider === "stripe-api") {
        const verification = verifyStripeWebhookSignature({ rawBody, receivedHeader: req.header("stripe-signature") ?? undefined, endpointSecret: ENV.stripeWebhookSecret });
        if (verification.configured && !verification.valid) {
          res.status(401).json({ ok: false, error: "Stripe webhook verification failed" });
          return;
        }
        providerVerified = verification.valid;
      } else if (signedProvider === "typeform") {
        const verification = verifyTypeformWebhookSignature({ rawBody, receivedHeader: req.header("typeform-signature") ?? undefined, webhookSecret: ENV.typeformWebhookSecret });
        if (verification.configured && !verification.valid) {
          res.status(401).json({ ok: false, error: "Typeform webhook verification failed" });
          return;
        }
        providerVerified = verification.valid;
      } else if (signedProvider === "hubspot") {
        const verification = verifyHubSpotWebhookSignature({ rawBody, receivedHeader: req.header("x-hubspot-signature") ?? undefined, clientSecret: ENV.hubSpotClientSecret });
        if (verification.configured && !verification.valid) {
          res.status(401).json({ ok: false, error: "HubSpot webhook verification failed" });
          return;
        }
        providerVerified = verification.valid;
      }

      const secret = req.header("x-vintage-webhook-secret");
      if (!providerVerified && !secret) {
        res.status(401).json({ ok: false, error: "Webhook authentication is required" });
        return;
      }
      const result = providerVerified
        ? socialProvider
          ? await database.receiveVerifiedSocialProviderWebhook({ endpointKey: req.params.endpointKey, eventType: headerEvent ?? bodyEvent, payload: req.body })
          : await database.receiveVerifiedCRMProviderWebhook({ endpointKey: req.params.endpointKey, eventType: headerEvent ?? bodyEvent, payload: req.body })
        : await database.receiveCRMWebhook({ endpointKey: req.params.endpointKey, secret: secret!, eventType: headerEvent ?? bodyEvent, payload: req.body });

      if (socialProvider?.supportsWebhooks) {
        const mapped = mapSocialProviderInboundEvent(socialProvider.key, req.body);
        await database.ingestSocialProviderEvent({
          organizationId: result.organizationId,
          provider: socialProvider.key,
          socialAccountId: typeof body?.socialAccountId === "number" ? body.socialAccountId : null,
          eventType: mapped.eventType || headerEvent || bodyEvent || "event",
          externalEventId: mapped.externalEventId,
          payload: mapped.payload,
          source: "webhook",
        });
      }
      res.status(202).json({ ok: true, ...result });
    } catch {
      res.status(400).json({ ok: false, error: "Webhook delivery failed" });
    }
  });

  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));

  const preferredPort = Number.parseInt(process.env.PORT || "3000", 10);
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) console.warn(`Configured port ${preferredPort} unavailable; using ${port}`);

  server.listen(port, () => {
    console.info(`[api] server listening on port ${port}`);
    startAutomationWorker();
  });
}

startServer().catch(() => {
  console.error("[api] startup failed; check server configuration and database connectivity");
  process.exitCode = 1;
});
