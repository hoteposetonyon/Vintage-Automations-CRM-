# Vintage Automations CRM — Complete Code Export, Part 06 of 06

Every file below is included with its exact project-relative path. Credential-like values are redacted only where necessary.


==================================================
FILE: /scripts/build-connector-catalog.mjs
FILENAME: build-connector-catalog.mjs
FILE TYPE: mjs
ROLE: Project developer utility
==================================================

```text
import { readFile, writeFile } from "node:fs/promises";

const sourcePath = "/home/ubuntu/upload/manus_connector_catalog.md";
const targetPath = "/home/ubuntu/vintage-automations-crm/lib/connector-catalog.ts";
const source = await readFile(sourcePath, "utf8");
let category = "";
const connectors = [];

for (const line of source.split(/\r?\n/)) {
  const categoryMatch = line.match(/^##\s+(.+)$/);
  if (categoryMatch) {
    category = categoryMatch[1].trim();
    continue;
  }
  const connectorMatch = line.match(/^\|\s+\*\*(.+?)\*\*\s+\|\s+(.+?)\s+\|$/);
  if (connectorMatch && category) {
    connectors.push({
      id: connectorMatch[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      name: connectorMatch[1],
      category,
      description: connectorMatch[2],
    });
  }
}

const sourceConnectorCount = connectors.length;
const explicitlyRequestedConnectors = [
  {
    id: "whatsapp-business-cloud",
    name: "WhatsApp Business Cloud",
    category: "Communication",
    description: "Meta WhatsApp Business Cloud API for approval-gated business messaging and conversation events.",
  },
];
for (const connector of explicitlyRequestedConnectors) {
  if (!connectors.some((item) => item.id === connector.id || item.name.toLowerCase() === connector.name.toLowerCase())) connectors.push(connector);
}

const output = `// Generated from /home/ubuntu/upload/manus_connector_catalog.md plus explicitly requested CRM providers. Do not hand-edit.\n\nexport const VINTAGE_CONNECTOR_CATALOG = ${JSON.stringify(connectors, null, 2)} as const;\n\nexport type VintageConnectorCatalogItem = (typeof VINTAGE_CONNECTOR_CATALOG)[number];\n\n/** The supplied document declares 348 integrations but contains this many named table rows. */\nexport const VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT = 348;\nexport const VINTAGE_CONNECTOR_SOURCE_ROW_COUNT = ${sourceConnectorCount};\nexport const VINTAGE_CONNECTOR_COUNT = VINTAGE_CONNECTOR_CATALOG.length;\n`;
await writeFile(targetPath, output, "utf8");
console.log(`Generated ${connectors.length} connectors at ${targetPath}`);
```


==================================================
FILE: /scripts/create_app_icon.py
FILENAME: create_app_icon.py
FILE TYPE: py
ROLE: Project developer utility
==================================================

```text
from pathlib import Path

from PIL import Image, ImageDraw


CANVAS = 1024
BG = "#18243F"
TEAL = "#13B8A6"
TEAL_LIGHT = "#5FE5D5"
INDIGO = "#101B31"


def draw_icon(output: Path) -> None:
    image = Image.new("RGB", (CANVAS, CANVAS), BG)
    draw = ImageDraw.Draw(image)

    # Subtle layered workflow field.
    draw.ellipse((94, 94, 930, 930), fill=INDIGO)
    draw.ellipse((150, 150, 874, 874), outline="#253655", width=8)

    # Continuous V-shaped automation path.
    path = [(265, 285), (490, 714), (762, 285)]
    draw.line(path, fill=TEAL, width=90, joint="curve")
    draw.line([(265, 285), (490, 714)], fill=TEAL_LIGHT, width=20)

    # Workflow nodes.
    for x, y, radius in ((265, 285, 66), (490, 714, 72), (762, 285, 66)):
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=BG, outline=TEAL, width=24)
        draw.ellipse((x - 17, y - 17, x + 17, y + 17), fill=TEAL_LIGHT)

    # Central routing spark.
    draw.polygon([(492, 426), (527, 495), (594, 528), (527, 560), (492, 630), (458, 560), (390, 528), (458, 495)], fill=TEAL_LIGHT)

    image.save(output, format="PNG", optimize=True)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    icon_path = root / "assets" / "images" / "icon.png"
    draw_icon(icon_path)
    for filename in ("splash-icon.png", "favicon.png", "android-icon-foreground.png"):
        draw_icon(root / "assets" / "images" / filename)
```


==================================================
FILE: /scripts/generate_qr.mjs
FILENAME: generate_qr.mjs
FILE TYPE: mjs
ROLE: Project developer utility
==================================================

```text
#!/usr/bin/env node
import QRCode from "qrcode";

const url = process.argv[2];

if (!url) {
  console.error('Usage: node scripts/generate_qr.mjs "exps://..."');
  process.exit(1);
}

await QRCode.toFile("expo-qr-code.png", url, { width: 512 });
console.log(`✅ QR code saved to expo-qr-code.png`);
```


==================================================
FILE: /scripts/load-env.js
FILENAME: load-env.js
FILE TYPE: js
ROLE: Project developer utility
==================================================

```javascript
/**
 * Custom environment loader that prioritizes system environment variables
 * over .env file values. This ensures that Manus platform-injected variables
 * are not overridden by placeholder values in .env
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(process.cwd(), ".env");

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  const lines = envContent.split("\n");

  lines.forEach((line) => {
    // Skip comments and empty lines
    if (!line || line.trim().startsWith("#")) return;

    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim().replace(/^["']|["']$/g, ""); // Remove quotes

      // Only set if not already defined in environment
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  });
}

// Map system variables to Expo public variables
const mappings = {
  VITE_APP_ID: "EXPO_PUBLIC_APP_ID",
  VITE_OAUTH_PORTAL_URL: "EXPO_PUBLIC_OAUTH_PORTAL_URL",
  OAUTH_SERVER_URL: "EXPO_PUBLIC_OAUTH_SERVER_URL",
  OWNER_OPEN_ID: "EXPO_PUBLIC_OWNER_OPEN_ID",
  OWNER_NAME: "EXPO_PUBLIC_OWNER_NAME",
};

for (const [systemVar, expoVar] of Object.entries(mappings)) {
  if (process.env[systemVar] && !process.env[expoVar]) {
    process.env[expoVar] = process.env[systemVar];
  }
}
```


==================================================
FILE: /scripts/reset-project.js
FILENAME: reset-project.js
FILE TYPE: js
ROLE: Project developer utility
==================================================

```javascript
#!/usr/bin/env node

/**
 * This script is used to reset the project to a blank state.
 * It deletes or moves the /app, /components, /hooks, /scripts, and /constants directories to /app-example based on user input and creates a new /app directory with an index.tsx and _layout.tsx file.
 * You can remove the `reset-project` script from package.json and safely delete this file after running it.
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const root = process.cwd();
const oldDirs = ["app", "components", "hooks", "constants", "scripts"];
const exampleDir = "app-example";
const newAppDir = "app";
const exampleDirPath = path.join(root, exampleDir);

const indexContent = `import { Text, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Edit app/index.tsx to edit this screen.</Text>
    </View>
  );
}
`;

const layoutContent = `import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const moveDirectories = async (userInput) => {
  try {
    if (userInput === "y") {
      // Create the app-example directory
      await fs.promises.mkdir(exampleDirPath, { recursive: true });
      console.log(`📁 /${exampleDir} directory created.`);
    }

    // Move old directories to new app-example directory or delete them
    for (const dir of oldDirs) {
      const oldDirPath = path.join(root, dir);
      if (fs.existsSync(oldDirPath)) {
        if (userInput === "y") {
          const newDirPath = path.join(root, exampleDir, dir);
          await fs.promises.rename(oldDirPath, newDirPath);
          console.log(`➡️ /${dir} moved to /${exampleDir}/${dir}.`);
        } else {
          await fs.promises.rm(oldDirPath, { recursive: true, force: true });
          console.log(`❌ /${dir} deleted.`);
        }
      } else {
        console.log(`➡️ /${dir} does not exist, skipping.`);
      }
    }

    // Create new /app directory
    const newAppDirPath = path.join(root, newAppDir);
    await fs.promises.mkdir(newAppDirPath, { recursive: true });
    console.log("\n📁 New /app directory created.");

    // Create index.tsx
    const indexPath = path.join(newAppDirPath, "index.tsx");
    await fs.promises.writeFile(indexPath, indexContent);
    console.log("📄 app/index.tsx created.");

    // Create _layout.tsx
    const layoutPath = path.join(newAppDirPath, "_layout.tsx");
    await fs.promises.writeFile(layoutPath, layoutContent);
    console.log("📄 app/_layout.tsx created.");

    console.log("\n✅ Project reset complete. Next steps:");
    console.log(
      `1. Run \`npx expo start\` to start a development server.\n2. Edit app/index.tsx to edit the main screen.${
        userInput === "y"
          ? `\n3. Delete the /${exampleDir} directory when you're done referencing it.`
          : ""
      }`,
    );
  } catch (error) {
    console.error(`❌ Error during script execution: ${error.message}`);
  }
};

rl.question(
  "Do you want to move existing files to /app-example instead of deleting them? (Y/n): ",
  (answer) => {
    const userInput = answer.trim().toLowerCase() || "y";
    if (userInput === "y" || userInput === "n") {
      moveDirectories(userInput).finally(() => rl.close());
    } else {
      console.log("❌ Invalid input. Please enter 'Y' or 'N'.");
      rl.close();
    }
  },
);
```


==================================================
FILE: /server/_core/context.ts
FILENAME: context.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(opts: CreateExpressContextOptions): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
```


==================================================
FILE: /server/_core/cookies.ts
FILENAME: cookies.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import type { CookieOptions, Request } from "express";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

function isIpAddress(host: string) {
  // Basic IPv4 check and IPv6 presence detection.
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  return host.includes(":");
}

function isSecureRequest(req: Request) {
  if (req.protocol === "https") return true;

  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;

  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");

  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}

/**
 * Extract parent domain for cookie sharing across subdomains.
 * e.g., "3000-xxx.manuspre.computer" -> ".manuspre.computer"
 * This allows cookies set by 3000-xxx to be read by 8081-xxx
 */
function getParentDomain(hostname: string): string | undefined {
  // Don't set domain for localhost or IP addresses
  if (LOCAL_HOSTS.has(hostname) || isIpAddress(hostname)) {
    return undefined;
  }

  // Split hostname into parts
  const parts = hostname.split(".");

  // Need at least 3 parts for a subdomain (e.g., "3000-xxx.manuspre.computer")
  // For "manuspre.computer", we can't set a parent domain
  if (parts.length < 3) {
    return undefined;
  }

  // Return parent domain with leading dot (e.g., ".manuspre.computer")
  // This allows cookie to be shared across all subdomains
  return "." + parts.slice(-2).join(".");
}

export function getSessionCookieOptions(
  req: Request,
): Pick<CookieOptions, "domain" | "httpOnly" | "path" | "sameSite" | "secure"> {
  const hostname = req.hostname;
  const domain = getParentDomain(hostname);

  return {
    domain,
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req),
  };
}
```


==================================================
FILE: /server/_core/dataApi.ts
FILENAME: dataApi.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
/**
 * Quick example (matches curl usage):
 *   await callDataApi("Youtube/search", {
 *     query: { gl: "US", hl: "en", q: "manus" },
 *   })
 */
import { ENV } from "./env";

export type DataApiCallOptions = {
  query?: Record<string, unknown>;
  body?: Record<string, unknown>;
  pathParams?: Record<string, unknown>;
  formData?: Record<string, unknown>;
};

export async function callDataApi(
  apiId: string,
  options: DataApiCallOptions = {},
): Promise<unknown> {
  if (!ENV.forgeApiUrl) {
    throw new Error("BUILT_IN_FORGE_API_URL is not configured");
  }
  if (!ENV.forgeApiKey) {
    throw new Error("BUILT_IN_FORGE_API_KEY is not configured");
  }

  // Build the full URL by appending the service path to the base URL
  const baseUrl = ENV.forgeApiUrl.endsWith("/") ? ENV.forgeApiUrl : `${ENV.forgeApiUrl}/`;
  const fullUrl = new URL("webdevtoken.v1.WebDevService/CallApi", baseUrl).toString();

  const response = await fetch(fullUrl, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "connect-protocol-version": "1",
      authorization: `Bearer ${ENV.forgeApiKey}`,
    },
    body: JSON.stringify({
      apiId,
      query: options.query,
      body: options.body,
      path_params: options.pathParams,
      multipart_form_data: options.formData,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Data API request failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`,
    );
  }

  const payload = await response.json().catch(() => ({}));
  if (payload && typeof payload === "object" && "jsonData" in payload) {
    try {
      return JSON.parse((payload as Record<string, string>).jsonData ?? "{}");
    } catch {
      return (payload as Record<string, unknown>).jsonData;
    }
  }
  return payload;
}
```


==================================================
FILE: /server/_core/env.ts
FILENAME: env.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: [REDACTED_CREDENTIAL] ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: [REDACTED_CREDENTIAL] ?? "",
  metaWebhookAppSecret: [REDACTED_CREDENTIAL] ?? "",
  metaWebhookVerifyToken: [REDACTED_CREDENTIAL] ?? "",
  linkedInClientSecret: [REDACTED_CREDENTIAL] ?? "",
  tikTokClientSecret: [REDACTED_CREDENTIAL] ?? "",
  hubSpotClientSecret: [REDACTED_CREDENTIAL] ?? "",
  googleOAuthClientId: process.env.GOOGLE_OAUTH_CLIENT_ID ?? "",
  googleOAuthClientSecret: [REDACTED_CREDENTIAL] ?? "",
  hubSpotClientId: process.env.HUBSPOT_CLIENT_ID ?? "",
  connectorOAuthRedirectBaseUrl: process.env.CONNECTOR_OAUTH_REDIRECT_BASE_URL ?? "",
  stripeWebhookSecret: [REDACTED_CREDENTIAL] ?? "",
  typeformWebhookSecret: [REDACTED_CREDENTIAL] ?? "",
};
```


==================================================
FILE: /server/_core/heartbeat.ts
FILENAME: heartbeat.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { TRPCError } from "@trpc/server";
import { ENV } from "./env";

export type HeartbeatJob = {
  name: string;
  /**
   * 6-field cron with seconds (`sec min hour dom mon dow`), UTC, min interval 60s.
   * Use `0` for the seconds field — e.g. `"0 0 9 * * *"` is daily 09:00 UTC.
   * See /home/ubuntu/skills/webdev-periodic-updates/SKILL.md.
   */
  cron: string;
  /** Callback path. MUST start with `/api/scheduled/`. */
  path: string;
  method?: "POST" | "PUT";
  payload?: unknown;
  description?: string;
};

/**
 * Update patch. All fields optional; unset = leave unchanged.
 * `enable`: true = resume, false = pause; omit = unchanged.
 * `name` is the (project, owner)-scope key and cannot be changed.
 */
export type HeartbeatJobUpdate = Partial<Omit<HeartbeatJob, "name">> & {
  enable?: boolean;
};

export type HeartbeatJobInfo = {
  taskUid: string;
  name: string;
  userId: string;
  description: string;
  cronExpression: string;
  callbackPath: string;
  callbackMethod: string;
  callbackPayload: string;
  isEnable: boolean;
  createdAt?: string | null;
  lastExecutedAt?: string | null;
  nextExecutionAt?: string | null;
};

const SERVICE = "webdevtoken.v1.WebDevService";

const buildEndpoint = (rpc: string): string => {
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Heartbeat service URL is not configured (BUILT_IN_FORGE_API_URL).",
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Heartbeat service API key is not configured (BUILT_IN_FORGE_API_KEY).",
    });
  }
  const baseUrl = ENV.forgeApiUrl;
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(`${SERVICE}/${rpc}`, normalizedBase).toString();
};

const callForge = async <T>(
  rpc: string,
  body: Record<string, unknown>,
  userSession: string
): Promise<T> => {
  const endpoint = buildEndpoint(rpc);
  const headers: Record<string, string> = {
    accept: "application/json",
    authorization: `Bearer ${ENV.forgeApiKey}`,
    "content-type": "application/json",
    "connect-protocol-version": "1",
  };
  // userSession is the decoded `app_session_id` cookie value (NOT the raw
  // Cookie header). Empty string falls back to the project owner identity.
  if (userSession) {
    headers["x-manus-user-session"] = userSession;
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `Heartbeat ${rpc} network error: ${String(error)}`,
    });
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw mapForgeError(response, detail, rpc);
  }
  return (await response.json()) as T;
};

const mapForgeError = (
  response: Response,
  detail: string,
  rpc: string
): TRPCError => {
  const status = response.status;
  let code: TRPCError["code"] = "INTERNAL_SERVER_ERROR";
  if (status === 401) code = "UNAUTHORIZED";
  else if (status === 403) code = "FORBIDDEN";
  else if (status === 404) code = "NOT_FOUND";
  else if (status === 400 || status === 422) code = "BAD_REQUEST";
  else if (status === 409) code = "CONFLICT";
  else if (status === 429) code = "TOO_MANY_REQUESTS";
  return new TRPCError({
    code,
    message: `Heartbeat ${rpc} failed (${status})${detail ? `: ${detail}` : ""}`,
  });
};

const stringifyPayload = (payload: unknown): string => {
  if (payload === undefined || payload === null) return "{}";
  if (typeof payload === "string") return payload;
  return JSON.stringify(payload);
};

const validateCallbackPath = (path: string): void => {
  if (!path || !path.startsWith("/api/scheduled/")) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "callback path must start with /api/scheduled/",
    });
  }
};

/**
 * Create a new HTTP cron job. Returns the assigned `taskUid` to persist on
 * your business row so callbacks can dereference it.
 */
export async function createHeartbeatJob(
  job: HeartbeatJob,
  userSession: string
): Promise<{ taskUid: string; nextExecutionAt?: string | null }> {
  validateCallbackPath(job.path);
  return callForge<{ taskUid: string; nextExecutionAt?: string | null }>(
    "CreateHeartbeatJob",
    {
      name: job.name,
      cronExpression: job.cron,
      callbackPath: job.path,
      callbackMethod: job.method ?? "POST",
      callbackPayload: stringifyPayload(job.payload),
      description: job.description ?? "",
    },
    userSession
  );
}

/**
 * Update an existing cron located by `taskUid`. Only fields you pass in
 * `patch` are mutated. `enable` flips resume/pause; omit to leave alone.
 */
export async function updateHeartbeatJob(
  taskUid: string,
  patch: HeartbeatJobUpdate,
  userSession: string
): Promise<{ nextExecutionAt?: string | null }> {
  if (patch.path !== undefined) validateCallbackPath(patch.path);
  const body: Record<string, unknown> = { taskUid };
  if (patch.cron !== undefined) body.cronExpression = patch.cron;
  if (patch.path !== undefined) body.callbackPath = patch.path;
  if (patch.method !== undefined) body.callbackMethod = patch.method;
  if (patch.payload !== undefined) {
    body.callbackPayload = stringifyPayload(patch.payload);
  }
  if (patch.description !== undefined) body.description = patch.description;
  if (patch.enable !== undefined) body.enable = patch.enable;
  return callForge<{ nextExecutionAt?: string | null }>(
    "UpdateHeartbeatJob",
    body,
    userSession
  );
}

/** Delete a cron located by `taskUid`. Idempotent on caller side. */
export async function deleteHeartbeatJob(
  taskUid: string,
  userSession: string
): Promise<void> {
  await callForge("DeleteHeartbeatJob", { taskUid }, userSession);
}

/**
 * List cron jobs owned by the resolved actor (end-user when `userSession`
 * is set, project owner otherwise) within the current project.
 *
 * `actorUserId` in the response echoes whose cron list you got back. End-users
 * cannot list other users' crons via this SDK; cross-user inspection is
 * owner-only via the sandbox CLI (`manus-heartbeat list --user-id <uid>`).
 */
export async function listHeartbeatJobs(
  userSession: string,
  pagination?: { page?: number; pageSize?: number }
): Promise<{ total: number; actorUserId: string; jobs: HeartbeatJobInfo[] }> {
  const body: Record<string, unknown> = {};
  if (pagination?.page !== undefined) body.page = pagination.page;
  if (pagination?.pageSize !== undefined) body.pageSize = pagination.pageSize;
  return callForge<{
    total: number;
    actorUserId: string;
    jobs: HeartbeatJobInfo[];
  }>("ListHeartbeatJobs", body, userSession);
}
```


==================================================
FILE: /server/_core/imageGeneration.ts
FILENAME: imageGeneration.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
/**
 * Image generation helper using internal ImageService
 *
 * Example usage:
 *   const { url: imageUrl } = await generateImage({
 *     prompt: "A serene landscape with mountains"
 *   });
 *
 * For editing:
 *   const { url: imageUrl } = await generateImage({
 *     prompt: "Add a rainbow to this landscape",
 *     originalImages: [{
 *       url: "https://example.com/original.jpg",
 *       mimeType: "image/jpeg"
 *     }]
 *   });
 */
import { storagePut } from "../storage";
import { ENV } from "./env";

// Default model for generated sites. "MODEL_GPT_IMAGE_2" is the forge images.v1
// enum for GPT Image 2 (id: gpt-image-2). If omitted, forge falls back to Gemini 2.5 Flash.
const DEFAULT_IMAGE_MODEL = "MODEL_GPT_IMAGE_2";
const DEFAULT_IMAGE_QUALITY = "medium";

export type GenerateImageOptions = {
  prompt: string;
  originalImages?: Array<{
    url?: string;
    b64Json?: string;
    mimeType?: string;
  }>;
  /** Forge image model enum, e.g. "MODEL_GPT_IMAGE_2". Defaults to GPT Image 2. */
  model?: string;
  /** Generation quality, e.g. "medium" | "high". Defaults to "medium" for GPT Image 2. */
  quality?: string;
};

export type GenerateImageResponse = {
  url?: string;
};

export async function generateImage(options: GenerateImageOptions): Promise<GenerateImageResponse> {
  if (!ENV.forgeApiUrl) {
    throw new Error("BUILT_IN_FORGE_API_URL is not configured");
  }
  if (!ENV.forgeApiKey) {
    throw new Error("BUILT_IN_FORGE_API_KEY is not configured");
  }

  // Build the full URL by appending the service path to the base URL
  const baseUrl = ENV.forgeApiUrl.endsWith("/") ? ENV.forgeApiUrl : `${ENV.forgeApiUrl}/`;
  const fullUrl = new URL("images.v1.ImageService/GenerateImage", baseUrl).toString();

  const model = options.model ?? DEFAULT_IMAGE_MODEL;
  const quality = options.quality ?? (model === DEFAULT_IMAGE_MODEL ? DEFAULT_IMAGE_QUALITY : undefined);

  const response = await fetch(fullUrl, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "connect-protocol-version": "1",
      authorization: `Bearer ${ENV.forgeApiKey}`,
    },
    body: JSON.stringify({
      prompt: options.prompt,
      original_images: options.originalImages || [],
      model,
      ...(quality ? { quality } : {}),
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Image generation request failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`,
    );
  }

  const result = (await response.json()) as {
    image: {
      b64Json: string;
      mimeType: string;
    };
  };
  const base64Data = result.image.b64Json;
  const buffer = Buffer.from(base64Data, "base64");

  // Save to S3
  const { url } = await storagePut(`generated/${Date.now()}.png`, buffer, result.image.mimeType);
  return {
    url,
  };
}

export type ImageModelInfo = {
  /** Forge model enum, e.g. "MODEL_GPT_IMAGE_2". Pass into generateImage({ model }). */
  model?: string;
  /** Stable model id, e.g. "gpt-image-2". */
  id?: string;
};

export type ListImageModelsResponse = {
  models: ImageModelInfo[];
};

/**
 * List the image models the internal ImageService currently supports.
 * Feed a returned `model` value into generateImage({ model }).
 */
export async function listImageModels(): Promise<ListImageModelsResponse> {
  if (!ENV.forgeApiUrl) {
    throw new Error("BUILT_IN_FORGE_API_URL is not configured");
  }
  if (!ENV.forgeApiKey) {
    throw new Error("BUILT_IN_FORGE_API_KEY is not configured");
  }

  const baseUrl = ENV.forgeApiUrl.endsWith("/") ? ENV.forgeApiUrl : `${ENV.forgeApiUrl}/`;
  const fullUrl = new URL("images.v1.ImageService/ListModels", baseUrl).toString();

  const response = await fetch(fullUrl, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "connect-protocol-version": "1",
      authorization: `Bearer ${ENV.forgeApiKey}`,
    },
    body: "{}",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `List image models failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`,
    );
  }

  const result = (await response.json()) as { models?: ImageModelInfo[] };
  return { models: result.models ?? [] };
}
```


==================================================
FILE: /server/_core/index.ts
FILENAME: index.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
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
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Enable CORS for all routes - reflect the request origin to support credentials
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.header("Access-Control-Allow-Origin", origin);
    }
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Vintage-Webhook-Secret, X-Vintage-Event, Stripe-Signature, Typeform-Signature, X-HubSpot-Signature",
    );
    res.header("Access-Control-Allow-Credentials", "true");

    // Handle preflight requests
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
      return;
    }
    next();
  });

  app.use(express.json({ limit: "50mb", verify: (req, _res, buffer) => { (req as RawBodyRequest).rawBody = Buffer.from(buffer); } }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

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
        const challenge = createLinkedInWebhookChallenge(typeof req.query.challengeCode === "string" ? req.query.challengeCode : undefined, ENV.linkedInClientSecret);
        if (!challenge) throw new Error("LinkedIn webhook validation is not configured on the server");
        res.status(200).json(challenge);
        return;
      }
      if (["facebook", "instagram"].includes(socialProvider?.key ?? "")) {
        const mode = typeof req.query["hub.mode"] === "string" ? req.query["hub.mode"] : "";
        const token = typeof req.query["hub.verify_token"] === "string" ? req.query["hub.verify_token"] : "";
        const challenge = typeof req.query["hub.challenge"] === "string" ? req.query["hub.challenge"] : "";
        if (mode === "subscribe" && challenge && ENV.metaWebhookVerifyToken && token === ENV.metaWebhookVerifyToken) { res.status(200).send(challenge); return; }
      }
      res.status(404).json({ ok: false, error: "This provider does not use a GET webhook verification route." });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Webhook verification failed";
      res.status(400).json({ ok: false, error: message });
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
      if (socialProvider?.key === "facebook" || socialProvider?.key === "instagram") providerVerified = verifyMetaWebhookSignature(rawBody, req.header("x-hub-signature-256") ?? undefined, ENV.metaWebhookAppSecret);
      else if (socialProvider?.key === "linkedin") providerVerified = verifyLinkedInWebhookSignature(rawBody, req.header("x-li-signature") ?? undefined, ENV.linkedInClientSecret);
      else if (socialProvider?.key === "tiktok") providerVerified = verifyTikTokWebhookSignature({ rawBody, receivedHeader: req.header("tiktok-signature") ?? undefined, clientSecret: ENV.tikTokClientSecret }).valid;
      else if (signedProvider === "stripe" || signedProvider === "stripe-api") {
        const verification = verifyStripeWebhookSignature({ rawBody, receivedHeader: req.header("stripe-signature") ?? undefined, endpointSecret: ENV.stripeWebhookSecret });
        if (verification.configured && !verification.valid) { res.status(401).json({ ok: false, error: `Stripe webhook verification failed: ${verification.reason}` }); return; }
        providerVerified = verification.valid;
      } else if (signedProvider === "typeform") {
        const verification = verifyTypeformWebhookSignature({ rawBody, receivedHeader: req.header("typeform-signature") ?? undefined, webhookSecret: ENV.typeformWebhookSecret });
        if (verification.configured && !verification.valid) { res.status(401).json({ ok: false, error: `Typeform webhook verification failed: ${verification.reason}` }); return; }
        providerVerified = verification.valid;
      } else if (signedProvider === "hubspot") {
        const verification = verifyHubSpotWebhookSignature({ rawBody, receivedHeader: req.header("x-hubspot-signature") ?? undefined, clientSecret: ENV.hubSpotClientSecret });
        if (verification.configured && !verification.valid) { res.status(401).json({ ok: false, error: `HubSpot webhook verification failed: ${verification.reason}` }); return; }
        providerVerified = verification.valid;
      }
      const secret = req.header("x-vintage-webhook-secret");
      if (!providerVerified && !secret) { res.status(401).json({ ok: false, error: "Webhook authentication is required" }); return; }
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
    } catch (error) {
      const message = error instanceof Error ? error.message : "Webhook delivery failed";
      const status = message.includes("authentication") || message.includes("unavailable") || message.includes("allowed") ? 401 : 400;
      res.status(status).json({ ok: false, error: message });
    }
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`[api] server listening on port ${port}`);
    startAutomationWorker();
  });
}

startServer().catch(console.error);
```


==================================================
FILE: /server/_core/llm.ts
FILENAME: llm.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { ENV } from "./env";

export type Role = "system" | "user" | "assistant" | "tool" | "function";

export type TextContent = {
  type: "text";
  text: string;
};

export type ImageContent = {
  type: "image_url";
  image_url: {
    url: string;
    detail?: "auto" | "low" | "high";
  };
};

export type FileContent = {
  type: "file_url";
  file_url: {
    url: string;
    mime_type?: "audio/mpeg" | "audio/wav" | "application/pdf" | "audio/mp4" | "video/mp4";
  };
};

export type MessageContent = string | TextContent | ImageContent | FileContent;

export type Message = {
  role: Role;
  content: MessageContent | MessageContent[];
  name?: string;
  tool_call_id?: string;
};

export type Tool = {
  type: "function";
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, unknown>;
  };
};

export type ToolChoicePrimitive = "none" | "auto" | "required";
export type ToolChoiceByName = { name: string };
export type ToolChoiceExplicit = {
  type: "function";
  function: {
    name: string;
  };
};

export type ToolChoice = ToolChoicePrimitive | ToolChoiceByName | ToolChoiceExplicit;

export type InvokeParams = {
  messages: Message[];
  tools?: Tool[];
  toolChoice?: ToolChoice;
  tool_choice?: ToolChoice;
  maxTokens?: number;
  max_tokens?: number;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
  model?: string;
  thinking?: Record<string, unknown>;
  reasoning?: Record<string, unknown>;
};

export type ToolCall = {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
};

export type InvokeResult = {
  id: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: Role;
      content: string | Array<TextContent | ImageContent | FileContent>;
      tool_calls?: ToolCall[];
    };
    finish_reason: string | null;
  }>;
  usage?: {
    prompt_tokens: [REDACTED_CREDENTIAL]
    completion_tokens: [REDACTED_CREDENTIAL]
    total_tokens: [REDACTED_CREDENTIAL]
  };
};

export type JsonSchema = {
  name: string;
  schema: Record<string, unknown>;
  strict?: boolean;
};

export type OutputSchema = JsonSchema;

export type ResponseFormat =
  | { type: "text" }
  | { type: "json_object" }
  | { type: "json_schema"; json_schema: JsonSchema };

const ensureArray = (value: MessageContent | MessageContent[]): MessageContent[] =>
  Array.isArray(value) ? value : [value];

const normalizeContentPart = (part: MessageContent): TextContent | ImageContent | FileContent => {
  if (typeof part === "string") {
    return { type: "text", text: part };
  }

  if (part.type === "text") {
    return part;
  }

  if (part.type === "image_url") {
    return part;
  }

  if (part.type === "file_url") {
    return part;
  }

  throw new Error("Unsupported message content part");
};

const normalizeMessage = (message: Message) => {
  const { role, name, tool_call_id } = message;

  if (role === "tool" || role === "function") {
    const content = ensureArray(message.content)
      .map((part) => (typeof part === "string" ? part : JSON.stringify(part)))
      .join("\n");

    return {
      role,
      name,
      tool_call_id,
      content,
    };
  }

  const contentParts = ensureArray(message.content).map(normalizeContentPart);

  // If there's only text content, collapse to a single string for compatibility
  if (contentParts.length === 1 && contentParts[0].type === "text") {
    return {
      role,
      name,
      content: contentParts[0].text,
    };
  }

  return {
    role,
    name,
    content: contentParts,
  };
};

const normalizeToolChoice = (
  toolChoice: ToolChoice | undefined,
  tools: Tool[] | undefined,
): "none" | "auto" | ToolChoiceExplicit | undefined => {
  if (!toolChoice) return undefined;

  if (toolChoice === "none" || toolChoice === "auto") {
    return toolChoice;
  }

  if (toolChoice === "required") {
    if (!tools || tools.length === 0) {
      throw new Error("tool_choice 'required' was provided but no tools were configured");
    }

    if (tools.length > 1) {
      throw new Error(
        "tool_choice 'required' needs a single tool or specify the tool name explicitly",
      );
    }

    return {
      type: "function",
      function: { name: tools[0].function.name },
    };
  }

  if ("name" in toolChoice) {
    return {
      type: "function",
      function: { name: toolChoice.name },
    };
  }

  return toolChoice;
};

const resolveApiUrl = () =>
  ENV.forgeApiUrl && ENV.forgeApiUrl.trim().length > 0
    ? `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/chat/completions`
    : "https://forge.manus.im/v1/chat/completions";

const assertApiKey = () => {
  if (!ENV.forgeApiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
};

const normalizeResponseFormat = ({
  responseFormat,
  response_format,
  outputSchema,
  output_schema,
}: {
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
}):
  | { type: "json_schema"; json_schema: JsonSchema }
  | { type: "text" }
  | { type: "json_object" }
  | undefined => {
  const explicitFormat = responseFormat || response_format;
  if (explicitFormat) {
    if (explicitFormat.type === "json_schema" && !explicitFormat.json_schema?.schema) {
      throw new Error("responseFormat json_schema requires a defined schema object");
    }
    return explicitFormat;
  }

  const schema = outputSchema || output_schema;
  if (!schema) return undefined;

  if (!schema.name || !schema.schema) {
    throw new Error("outputSchema requires both name and schema");
  }

  return {
    type: "json_schema",
    json_schema: {
      name: schema.name,
      schema: schema.schema,
      ...(typeof schema.strict === "boolean" ? { strict: schema.strict } : {}),
    },
  };
};

const RETRY_MAX_RETRIES = 4;
const RETRY_BASE_DELAY_MS = 500;
const RETRY_MAX_DELAY_MS = 30_000;

type FetchInit = NonNullable<Parameters<typeof fetch>[1]>;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const parseRetryAfter = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, at - Date.now());
};

// Equal-jitter exponential backoff. The cap/2 floor guarantees a minimum delay so a
// misbehaving caller loop slows down instead of hammering the upstream while it keeps
// returning errors.
const computeBackoffDelay = (attempt: number, retryAfterMs?: number): number => {
  const cap = Math.min(RETRY_BASE_DELAY_MS * 2 ** attempt, RETRY_MAX_DELAY_MS);
  const jittered = cap / 2 + Math.random() * (cap / 2);
  return Math.min(Math.max(jittered, retryAfterMs ?? 0), RETRY_MAX_DELAY_MS);
};

// Retries non-2xx responses and network errors with exponential backoff, then returns
// the final Response so callers keep their existing error handling.
const fetchWithBackoff = async (url: string, init: FetchInit): Promise<Response> => {
  let lastError: unknown;

  for (let attempt = 0; attempt <= RETRY_MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, init);
      if (response.ok || attempt === RETRY_MAX_RETRIES) {
        return response;
      }

      const retryAfterMs = parseRetryAfter(response.headers.get("retry-after"));
      try {
        await response.body?.cancel();
      } catch {
        // Body already settled; nothing to clean up.
      }
      console.warn(
        `LLM request retry ${attempt + 1}/${RETRY_MAX_RETRIES} after status ${response.status}`,
      );
      await sleep(computeBackoffDelay(attempt, retryAfterMs));
    } catch (error) {
      lastError = error;
      if (attempt === RETRY_MAX_RETRIES) throw error;
      console.warn(
        `LLM request retry ${attempt + 1}/${RETRY_MAX_RETRIES} after network error`,
      );
      await sleep(computeBackoffDelay(attempt));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("LLM request failed after exhausting retries");
};

export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  assertApiKey();

  const {
    messages,
    tools,
    toolChoice,
    tool_choice,
    outputSchema,
    output_schema,
    responseFormat,
    response_format,
    model,
    thinking,
    reasoning,
    maxTokens,
    max_tokens,
  } = params;

  const payload: Record<string, unknown> = {
    messages: messages.map(normalizeMessage),
  };

  if (model) {
    payload.model = model;
  }

  if (tools && tools.length > 0) {
    payload.tools = tools;
  }

  const normalizedToolChoice = normalizeToolChoice(toolChoice || tool_choice, tools);
  if (normalizedToolChoice) {
    payload.tool_choice = normalizedToolChoice;
  }

  const resolvedMaxTokens = max_tokens ?? maxTokens;
  if (typeof resolvedMaxTokens === "number") {
    payload.max_tokens = resolvedMaxTokens;
  }

  if (thinking) {
    payload.thinking = thinking;
  }
  if (reasoning) {
    payload.reasoning = reasoning;
  }

  const normalizedResponseFormat = normalizeResponseFormat({
    responseFormat,
    response_format,
    outputSchema,
    output_schema,
  });

  if (normalizedResponseFormat) {
    payload.response_format = normalizedResponseFormat;
  }

  const response = await fetchWithBackoff(resolveApiUrl(), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${ENV.forgeApiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`LLM invoke failed: ${response.status} ${response.statusText} – ${errorText}`);
  }

  return (await response.json()) as InvokeResult;
}

export type ModelInfo = {
  id: string;
  object: string;
  created: number;
  owned_by: string;
};

export type ModelsResponse = {
  object: string;
  data: ModelInfo[];
};

export async function listLLMModels(): Promise<ModelsResponse> {
  assertApiKey();

  const url =
    ENV.forgeApiUrl && ENV.forgeApiUrl.trim().length > 0
      ? `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/models`
      : "https://forge.manus.im/v1/models";

  const response = await fetchWithBackoff(url, {
    headers: { authorization: `Bearer ${ENV.forgeApiKey}` },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `List LLM models failed: ${response.status} ${response.statusText} – ${errorText}`,
    );
  }

  return (await response.json()) as ModelsResponse;
}
```


==================================================
FILE: /server/_core/notification.ts
FILENAME: notification.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { TRPCError } from "@trpc/server";
import { ENV } from "./env";

export type NotificationPayload = {
  title: string;
  content: string;
};

const TITLE_MAX_LENGTH = 1200;
const CONTENT_MAX_LENGTH = 20000;

const trimValue = (value: string): string => value.trim();
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const buildEndpointUrl = (baseUrl: string): string => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL("webdevtoken.v1.WebDevService/SendNotification", normalizedBase).toString();
};

const validatePayload = (input: NotificationPayload): NotificationPayload => {
  if (!isNonEmptyString(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required.",
    });
  }
  if (!isNonEmptyString(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required.",
    });
  }

  const title = trimValue(input.title);
  const content = trimValue(input.content);

  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`,
    });
  }

  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`,
    });
  }

  return { title, content };
};

/**
 * Dispatches a project-owner notification through the Manus Notification Service.
 * Returns `true` if the request was accepted, `false` when the upstream service
 * cannot be reached (callers can fall back to email/slack). Validation errors
 * bubble up as TRPC errors so callers can fix the payload.
 */
export async function notifyOwner(payload: NotificationPayload): Promise<boolean> {
  const { title, content } = validatePayload(payload);

  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured.",
    });
  }

  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured.",
    });
  }

  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1",
      },
      body: JSON.stringify({ title, content }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${
          detail ? `: ${detail}` : ""
        }`,
      );
      return false;
    }

    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}
```


==================================================
FILE: /server/_core/oauth.ts
FILENAME: oauth.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { COOKIE_NAME, ONE_YEAR_MS } from "../../shared/const.js";
import type { Express, Request, Response } from "express";
import { getUserByOpenId, upsertUser } from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

async function syncUser(userInfo: {
  openId?: string | null;
  name?: string | null;
  email?: string | null;
  loginMethod?: string | null;
  platform?: string | null;
}) {
  if (!userInfo.openId) {
    throw new Error("openId missing from user info");
  }

  const lastSignedIn = new Date();
  await upsertUser({
    openId: userInfo.openId,
    name: userInfo.name || null,
    email: userInfo.email ?? null,
    loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
    lastSignedIn,
  });
  const saved = await getUserByOpenId(userInfo.openId);
  return (
    saved ?? {
      openId: userInfo.openId,
      name: userInfo.name,
      email: userInfo.email,
      loginMethod: userInfo.loginMethod ?? null,
      lastSignedIn,
    }
  );
}

function buildUserResponse(
  user:
    | Awaited<ReturnType<typeof getUserByOpenId>>
    | {
        openId: string;
        name?: string | null;
        email?: string | null;
        loginMethod?: string | null;
        lastSignedIn?: Date | null;
      },
) {
  return {
    id: (user as any)?.id ?? null,
    openId: user?.openId ?? null,
    name: user?.name ?? null,
    email: user?.email ?? null,
    loginMethod: user?.loginMethod ?? null,
    lastSignedIn: (user?.lastSignedIn ?? new Date()).toISOString(),
  };
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      await syncUser(userInfo);
      const sessionToken = await sdk.createSessionToken(userInfo.openId!, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      // Redirect to the frontend URL (Expo web on port 8081)
      // Cookie is set with parent domain so it works across both 3000 and 8081 subdomains
      const frontendUrl =
        process.env.EXPO_WEB_PREVIEW_URL ||
        process.env.EXPO_PACKAGER_PROXY_URL ||
        "http://localhost:8081";
      res.redirect(302, frontendUrl);
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });

  app.get("/api/oauth/mobile", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      const user = await syncUser(userInfo);

      const sessionToken = await sdk.createSessionToken(userInfo.openId!, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      res.json({
        app_session_id: sessionToken,
        user: buildUserResponse(user),
      });
    } catch (error) {
      console.error("[OAuth] Mobile exchange failed", error);
      res.status(500).json({ error: "OAuth mobile exchange failed" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    const cookieOptions = getSessionCookieOptions(req);
    res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    res.json({ success: true });
  });

  // Get current authenticated user - works with both cookie (web) and Bearer token (mobile)
  app.get("/api/auth/me", async (req: Request, res: Response) => {
    try {
      const user = await sdk.authenticateRequest(req);
      res.json({ user: buildUserResponse(user) });
    } catch (error) {
      console.error("[Auth] /api/auth/me failed:", error);
      res.status(401).json({ error: "Not authenticated", user: null });
    }
  });

  // Establish session cookie from Bearer token
  // Used by iframe preview: frontend receives token via postMessage, then calls this endpoint
  // to get a proper Set-Cookie response from the backend (3000-xxx domain)
  app.post("/api/auth/session", async (req: Request, res: Response) => {
    try {
      // Authenticate using Bearer token from Authorization header
      const user = await sdk.authenticateRequest(req);

      // Get the token from the Authorization header to set as cookie
      const authHeader = req.headers.authorization || req.headers.Authorization;
      if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
        res.status(400).json({ error: "Bearer token required" });
        return;
      }
      const token = authHeader.slice("Bearer ".length).trim();

      // Set cookie for this domain (3000-xxx)
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      res.json({ success: true, user: buildUserResponse(user) });
    } catch (error) {
      console.error("[Auth] /api/auth/session failed:", error);
      res.status(401).json({ error: "Invalid token" });
    }
  });
}
```


==================================================
FILE: /server/_core/sdk.ts
FILENAME: sdk.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { AXIOS_TIMEOUT_MS, COOKIE_NAME, ONE_YEAR_MS } from "../../shared/const.js";
import { ForbiddenError } from "../../shared/_core/errors.js";
import axios, { type AxiosInstance } from "axios";
import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { ENV } from "./env";
import type {
  ExchangeTokenRequest,
  ExchangeTokenResponse,
  GetUserInfoResponse,
  GetUserInfoWithJwtRequest,
  GetUserInfoWithJwtResponse,
} from "./types/manusTypes";
// Utility function
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

export type SessionPayload = {
  openId: string;
  appId: string;
  name: string;
};

const EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
const GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
const GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;

class OAuthService {
  constructor(private client: ReturnType<typeof axios.create>) {
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable.",
      );
    }
  }

  private decodeState(state: string): string {
    const redirectUri = atob(state);
    return redirectUri;
  }

  async getTokenByCode(code: string, state: string): Promise<ExchangeTokenResponse> {
    const payload: ExchangeTokenRequest = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state),
    };

    const { data } = await this.client.post<ExchangeTokenResponse>(EXCHANGE_TOKEN_PATH, payload);

    return data;
  }

  async getUserInfoByToken(token: ExchangeTokenResponse): Promise<GetUserInfoResponse> {
    const { data } = await this.client.post<GetUserInfoResponse>(GET_USER_INFO_PATH, {
      accessToken: [REDACTED_CREDENTIAL]
    });

    return data;
  }
}

const createOAuthHttpClient = (): AxiosInstance =>
  axios.create({
    baseURL: ENV.oAuthServerUrl,
    timeout: AXIOS_TIMEOUT_MS,
  });

class SDKServer {
  private readonly client: AxiosInstance;
  private readonly oauthService: OAuthService;

  constructor(client: AxiosInstance = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }

  private deriveLoginMethod(
    platforms: unknown,
    fallback: string | null | undefined,
  ): string | null {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set<string>(platforms.filter((p): p is string => typeof p === "string"));
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }

  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code: string, state: string): Promise<ExchangeTokenResponse> {
    return this.oauthService.getTokenByCode(code, state);
  }

  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken: string): Promise<GetUserInfoResponse> {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken,
    } as ExchangeTokenResponse);
    const loginMethod = this.deriveLoginMethod(
      (data as any)?.platforms,
      (data as any)?.platform ?? data.platform ?? null,
    );
    return {
      ...(data as any),
      platform: loginMethod,
      loginMethod,
    } as GetUserInfoResponse;
  }

  private parseCookies(cookieHeader: string | undefined) {
    if (!cookieHeader) {
      return new Map<string, string>();
    }

    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }

  private getSessionSecret() {
    const secret = ENV.cookieSecret;
    return new TextEncoder().encode(secret);
  }

  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(
    openId: string,
    options: { expiresInMs?: number; name?: string } = {},
  ): Promise<string> {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || "",
      },
      options,
    );
  }

  async signSession(
    payload: SessionPayload,
    options: { expiresInMs?: number } = {},
  ): Promise<string> {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1000);
    const secretKey = this.getSessionSecret();

    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name,
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setExpirationTime(expirationSeconds)
      .sign(secretKey);
  }

  async verifySession(
    cookieValue: string | undefined | null,
  ): Promise<{ openId: string; appId: string; name: string } | null> {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }

    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"],
      });
      const { openId, appId, name } = payload as Record<string, unknown>;

      if (!isNonEmptyString(openId) || !isNonEmptyString(appId) || !isNonEmptyString(name)) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }

      return {
        openId,
        appId,
        name,
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }

  async getUserInfoWithJwt(jwtToken: string): Promise<GetUserInfoWithJwtResponse> {
    const payload: GetUserInfoWithJwtRequest = {
      jwtToken,
      projectId: ENV.appId,
    };

    const { data } = await this.client.post<GetUserInfoWithJwtResponse>(
      GET_USER_INFO_WITH_JWT_PATH,
      payload,
    );

    const loginMethod = this.deriveLoginMethod(
      (data as any)?.platforms,
      (data as any)?.platform ?? data.platform ?? null,
    );
    return {
      ...(data as any),
      platform: loginMethod,
      loginMethod,
    } as GetUserInfoWithJwtResponse;
  }

  async authenticateRequest(req: Request): Promise<AuthenticatedUser> {
    // Regular authentication flow
    const authHeader = req.headers.authorization || req.headers.Authorization;
    let token: string | undefined;
    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
      token = [REDACTED_CREDENTIAL] ".length).trim();
    }

    const cookies = this.parseCookies(req.headers.cookie);
    const sessionCookie = token || cookies.get(COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);

    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }

    if (session.openId.startsWith(CRON_OPEN_ID_PREFIX)) {
      const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
      const taskUid = userInfo.taskUid ?? null;
      if (!taskUid) {
        throw ForbiddenError("Cron session missing task_uid");
      }
      return buildCronUser(userInfo);
    }

    const sessionUserId = session.openId;
    const signedInAt = new Date();
    let user = await db.getUserByOpenId(sessionUserId);

    // If user not in DB, sync from OAuth server automatically
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
        await db.upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt,
        });
        user = await db.getUserByOpenId(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }

    if (!user) {
      throw ForbiddenError("User not found");
    }

    await db.upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt,
    });

    return user;
  }
}

const CRON_OPEN_ID_PREFIX = "cron_";

/** Result of `sdk.authenticateRequest`. Cron callbacks set `isCron=true` and `taskUid`; see `/home/ubuntu/skills/webdev-periodic-updates/SKILL.md`. */
export type AuthenticatedUser = User & {
  taskUid?: string;
  isCron?: boolean;
};

function buildCronUser(userInfo: GetUserInfoWithJwtResponse): AuthenticatedUser {
  const now = new Date();
  return {
    id: -1,
    openId: userInfo.openId,
    name: userInfo.name || "Manus Scheduled Task",
    email: null,
    loginMethod: null,
    role: "user",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
    taskUid: userInfo.taskUid ?? undefined,
    isCron: true,
  } as AuthenticatedUser;
}

export const sdk = new SDKServer();
```


==================================================
FILE: /server/_core/storageProxy.ts
FILENAME: storageProxy.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import type { Express } from "express";
import { ENV } from "./env";

export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/*", async (req, res) => {
    const key = (req.params as Record<string, string>)[0];
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }

    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }

    try {
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/",
      );
      forgeUrl.searchParams.set("path", key);

      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
      });

      if (!forgeResp.ok) {
        const body = await forgeResp.text().catch(() => "");
        console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
        res.status(502).send("Storage backend error");
        return;
      }

      const { url } = (await forgeResp.json()) as { url: string };
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }

      res.set("Cache-Control", "no-store");
      res.redirect(307, url);
    } catch (err) {
      console.error("[StorageProxy] failed:", err);
      res.status(502).send("Storage proxy error");
    }
  });
}
```


==================================================
FILE: /server/_core/systemRouter.ts
FILENAME: systemRouter.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { z } from "zod";
import { notifyOwner } from "./notification";
import { adminProcedure, publicProcedure, router } from "./trpc";

export const systemRouter = router({
  health: publicProcedure
    .input(
      z.object({
        timestamp: z.number().min(0, "timestamp cannot be negative"),
      }),
    )
    .query(() => ({
      ok: true,
    })),

  notifyOwner: adminProcedure
    .input(
      z.object({
        title: z.string().min(1, "title is required"),
        content: z.string().min(1, "content is required"),
      }),
    )
    .mutation(async ({ input }) => {
      const delivered = await notifyOwner(input);
      return {
        success: delivered,
      } as const;
    }),
});
```


==================================================
FILE: /server/_core/trpc.ts
FILENAME: trpc.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from "../../shared/const.js";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { getCRMAccessContext } from "../db";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

const requireCRMOrganization = t.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  try {
    const crm = await getCRMAccessContext(ctx.user.id);
    return next({ ctx: { ...ctx, user: ctx.user, crm } });
  } catch (error) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: error instanceof Error ? error.message : "Organization access could not be resolved",
    });
  }
});

/** Use this for all organization-scoped CRM procedures. */
export const crmProcedure = protectedProcedure.use(requireCRMOrganization);

export const adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
```


==================================================
FILE: /server/_core/types/cookie.d.ts
FILENAME: cookie.d.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
declare module "cookie" {
  export function parse(str: string, options?: Record<string, unknown>): Record<string, string>;
}
```


==================================================
FILE: /server/_core/types/manusTypes.ts
FILENAME: manusTypes.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
// WebDev Auth TypeScript types
// Auto-generated from protobuf definitions
// Generated on: 2025-09-24T05:57:57.338Z

export interface AuthorizeRequest {
  redirectUri: string;
  projectId: string;
  state: string;
  responseType: string;
  scope: string;
}

export interface AuthorizeResponse {
  redirectUrl: string;
}

export interface ExchangeTokenRequest {
  grantType: string;
  code: string;
  refreshToken?: string;
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
}

export interface ExchangeTokenResponse {
  accessToken: [REDACTED_CREDENTIAL]
  tokenType: [REDACTED_CREDENTIAL]
  expiresIn: number;
  refreshToken?: string;
  scope: string;
  idToken: [REDACTED_CREDENTIAL]
}

export interface GetUserInfoRequest {
  accessToken: [REDACTED_CREDENTIAL]
}

export interface GetUserInfoResponse {
  openId: string;
  projectId: string;
  name: string;
  email?: string | null;
  platform?: string | null;
  loginMethod?: string | null;
}

export interface CanAccessRequest {
  openId: string;
  projectId: string;
}

export interface CanAccessResponse {
  canAccess: boolean;
}

export interface GetUserInfoWithJwtRequest {
  jwtToken: [REDACTED_CREDENTIAL]
  projectId: string;
}

export interface GetUserInfoWithJwtResponse {
  openId: string;
  projectId: string;
  name: string;
  email?: string | null;
  platform?: string | null;
  loginMethod?: string | null;
  /** Cron-only; references `schedule_task.uid`. */
  taskUid?: string | null;
}
```


==================================================
FILE: /server/_core/voiceTranscription.ts
FILENAME: voiceTranscription.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
/**
 * Voice transcription helper using internal Speech-to-Text service
 *
 * Frontend implementation guide:
 * 1. Capture audio using MediaRecorder API
 * 2. Upload audio to storage (e.g., S3) to get URL
 * 3. Call transcription with the URL
 *
 * Example usage:
 * ```tsx
 * // Frontend component
 * const transcribeMutation = trpc.voice.transcribe.useMutation({
 *   onSuccess: (data) => {
 *     console.log(data.text); // Full transcription
 *     console.log(data.language); // Detected language
 *     console.log(data.segments); // Timestamped segments
 *   }
 * });
 *
 * // After uploading audio to storage
 * transcribeMutation.mutate({
 *   audioUrl: uploadedAudioUrl,
 *   language: 'en', // optional
 *   prompt: 'Transcribe the meeting' // optional
 * });
 * ```
 */
import { ENV } from "./env";

export type TranscribeOptions = {
  audioUrl: string; // URL to the audio file (e.g., S3 URL)
  language?: string; // Optional: specify language code (e.g., "en", "es", "zh")
  prompt?: string; // Optional: custom prompt for the transcription
};

// Native Whisper API segment format
export type WhisperSegment = {
  id: number;
  seek: number;
  start: number;
  end: number;
  text: string;
  tokens: [REDACTED_CREDENTIAL]
  temperature: number;
  avg_logprob: number;
  compression_ratio: number;
  no_speech_prob: number;
};

// Native Whisper API response format
export type WhisperResponse = {
  task: "transcribe";
  language: string;
  duration: number;
  text: string;
  segments: WhisperSegment[];
};

export type TranscriptionResponse = WhisperResponse; // Return native Whisper API response directly

export type TranscriptionError = {
  error: string;
  code:
    | "FILE_TOO_LARGE"
    | "INVALID_FORMAT"
    | "TRANSCRIPTION_FAILED"
    | "UPLOAD_FAILED"
    | "SERVICE_ERROR";
  details?: string;
};

/**
 * Transcribe audio to text using the internal Speech-to-Text service
 *
 * @param options - Audio data and metadata
 * @returns Transcription result or error
 */
export async function transcribeAudio(
  options: TranscribeOptions,
): Promise<TranscriptionResponse | TranscriptionError> {
  try {
    // Step 1: Validate environment configuration
    if (!ENV.forgeApiUrl) {
      return {
        error: "Voice transcription service is not configured",
        code: "SERVICE_ERROR",
        details: "BUILT_IN_FORGE_API_URL is not set",
      };
    }
    if (!ENV.forgeApiKey) {
      return {
        error: "Voice transcription service authentication is missing",
        code: "SERVICE_ERROR",
        details: "BUILT_IN_FORGE_API_KEY is not set",
      };
    }

    // Step 2: Download audio from URL
    let audioBuffer: Buffer;
    let mimeType: string;
    try {
      const response = await fetch(options.audioUrl);
      if (!response.ok) {
        return {
          error: "Failed to download audio file",
          code: "INVALID_FORMAT",
          details: `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      audioBuffer = Buffer.from(await response.arrayBuffer());
      mimeType = response.headers.get("content-type") || "audio/mpeg";

      // Check file size (16MB limit)
      const sizeMB = audioBuffer.length / (1024 * 1024);
      if (sizeMB > 16) {
        return {
          error: "Audio file exceeds maximum size limit",
          code: "FILE_TOO_LARGE",
          details: `File size is ${sizeMB.toFixed(2)}MB, maximum allowed is 16MB`,
        };
      }
    } catch (error) {
      return {
        error: "Failed to fetch audio file",
        code: "SERVICE_ERROR",
        details: error instanceof Error ? error.message : "Unknown error",
      };
    }

    // Step 3: Create FormData for multipart upload to Whisper API
    const formData = new FormData();

    // Create a Blob from the buffer and append to form
    const filename = `audio.${getFileExtension(mimeType)}`;
    const audioBlob = new Blob([new Uint8Array(audioBuffer)], { type: mimeType });
    formData.append("file", audioBlob, filename);

    formData.append("model", "whisper-1");
    formData.append("response_format", "verbose_json");

    // Add prompt - use custom prompt if provided, otherwise generate based on language
    const prompt =
      options.prompt ||
      (options.language
        ? `Transcribe the user's voice to text, the user's working language is ${getLanguageName(options.language)}`
        : "Transcribe the user's voice to text");
    formData.append("prompt", prompt);

    // Step 4: Call the transcription service
    const baseUrl = ENV.forgeApiUrl.endsWith("/") ? ENV.forgeApiUrl : `${ENV.forgeApiUrl}/`;

    const fullUrl = new URL("v1/audio/transcriptions", baseUrl).toString();

    const response = await fetch(fullUrl, {
      method: "POST",
      headers: {
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "Accept-Encoding": "identity",
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      return {
        error: "Transcription service request failed",
        code: "TRANSCRIPTION_FAILED",
        details: `${response.status} ${response.statusText}${errorText ? `: ${errorText}` : ""}`,
      };
    }

    // Step 5: Parse and return the transcription result
    const whisperResponse = (await response.json()) as WhisperResponse;

    // Validate response structure
    if (!whisperResponse.text || typeof whisperResponse.text !== "string") {
      return {
        error: "Invalid transcription response",
        code: "SERVICE_ERROR",
        details: "Transcription service returned an invalid response format",
      };
    }

    return whisperResponse; // Return native Whisper API response directly
  } catch (error) {
    // Handle unexpected errors
    return {
      error: "Voice transcription failed",
      code: "SERVICE_ERROR",
      details: error instanceof Error ? error.message : "An unexpected error occurred",
    };
  }
}

/**
 * Helper function to get file extension from MIME type
 */
function getFileExtension(mimeType: string): string {
  const mimeToExt: Record<string, string> = {
    "audio/webm": "webm",
    "audio/mp3": "mp3",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/wave": "wav",
    "audio/ogg": "ogg",
    "audio/m4a": "m4a",
    "audio/mp4": "m4a",
  };

  return mimeToExt[mimeType] || "audio";
}

/**
 * Helper function to get full language name from ISO code
 */
function getLanguageName(langCode: string): string {
  const langMap: Record<string, string> = {
    en: "English",
    es: "Spanish",
    fr: "French",
    de: "German",
    it: "Italian",
    pt: "Portuguese",
    ru: "Russian",
    ja: "Japanese",
    ko: "Korean",
    zh: "Chinese",
    ar: "Arabic",
    hi: "Hindi",
    nl: "Dutch",
    pl: "Polish",
    tr: "Turkish",
    sv: "Swedish",
    da: "Danish",
    no: "Norwegian",
    fi: "Finnish",
  };

  return langMap[langCode] || langCode;
}

/**
 * Example tRPC procedure implementation:
 *
 * ```ts
 * // In server/routers.ts
 * import { transcribeAudio } from "./_core/voiceTranscription";
 *
 * export const voiceRouter = router({
 *   transcribe: protectedProcedure
 *     .input(z.object({
 *       audioUrl: z.string(),
 *       language: z.string().optional(),
 *       prompt: z.string().optional(),
 *     }))
 *     .mutation(async ({ input, ctx }) => {
 *       const result = await transcribeAudio(input);
 *
 *       // Check if it's an error
 *       if ('error' in result) {
 *         throw new TRPCError({
 *           code: 'BAD_REQUEST',
 *           message: result.error,
 *           cause: result,
 *         });
 *       }
 *
 *       // Optionally save transcription to database
 *       await db.insert(transcriptions).values({
 *         userId: ctx.user.id,
 *         text: result.text,
 *         duration: result.duration,
 *         language: result.language,
 *         audioUrl: input.audioUrl,
 *         createdAt: new Date(),
 *       });
 *
 *       return result;
 *     }),
 * });
 * ```
 */
```


==================================================
FILE: /server/ai-automation.ts
FILENAME: ai-automation.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { invokeLLM } from "./_core/llm";

export type AssistantActionType = "record_audit" | "create_task" | "move_deal" | "send_follow_up" | "call_webhook";
export type AssistantActionPolicy = "automatic" | "approval" | "excluded";
export type AssistantConnectorContext = {
  key: string;
  label: string;
  status: string;
  connectionMode: string;
  isReady: boolean;
  guidance: string;
};

export type AssistantProposal = {
  title: string;
  summary: string;
  requestedOutcome: string;
  trigger: { type: "new_contact" | "deal_stage_change" | "task_overdue" | "form_submission" | "webhook" | "schedule"; label: string };
  conditions: Array<{ field: string; operator: "equals" | "not_equals" | "contains" | "exists"; value?: string }>;
  actions: Array<{ type: AssistantActionType; label: string; value?: string; policy: AssistantActionPolicy; requiresApproval: boolean }>;
  requiredConnectors: Array<{ key: string; label: string; reason: string; status: "not_required" | "needs_connection" | "ready"; connectionMode?: string; guidance?: string }>;
  approvalRequired: boolean;
  riskNotes: string[];
  contentDraft?: { title: string; body: string; channels: string[] };
};

const proposalSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "summary", "requestedOutcome", "trigger", "conditions", "actions", "requiredConnectors", "approvalRequired", "riskNotes"],
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    requestedOutcome: { type: "string" },
    trigger: { type: "object", additionalProperties: false, required: ["type", "label"], properties: { type: { type: "string", enum: ["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"] }, label: { type: "string" } } },
    conditions: { type: "array", items: { type: "object", additionalProperties: false, required: ["field", "operator"], properties: { field: { type: "string" }, operator: { type: "string", enum: ["equals", "not_equals", "contains", "exists"] }, value: { type: "string" } } } },
    actions: { type: "array", minItems: 1, items: { type: "object", additionalProperties: false, required: ["type", "label", "policy", "requiresApproval"], properties: { type: { type: "string", enum: ["record_audit", "create_task", "move_deal", "send_follow_up", "call_webhook"] }, label: { type: "string" }, value: { type: "string" }, policy: { type: "string", enum: ["automatic", "approval", "excluded"] }, requiresApproval: { type: "boolean" } } } },
    requiredConnectors: { type: "array", items: { type: "object", additionalProperties: false, required: ["key", "label", "reason", "status"], properties: { key: { type: "string" }, label: { type: "string" }, reason: { type: "string" }, status: { type: "string", enum: ["not_required", "needs_connection", "ready"] }, connectionMode: { type: "string" }, guidance: { type: "string" } } } },
    approvalRequired: { type: "boolean" },
    riskNotes: { type: "array", items: { type: "string" } },
    contentDraft: { type: "object", additionalProperties: false, required: ["title", "body", "channels"], properties: { title: { type: "string" }, body: { type: "string" }, channels: { type: "array", items: { type: "string" } } } },
  },
} as const;

function fallbackProposal(prompt: string, includeContentDraft: boolean, connectors: AssistantConnectorContext[]): AssistantProposal {
  const normalized = prompt.toLowerCase();
  const likelyKeys = [
    ...(normalized.match(/email|gmail|newsletter|inbox/) ? ["gmail"] : []),
    ...(normalized.match(/whatsapp|message|sms/) ? ["whatsapp-cloud-api", "whatsapp-business"] : []),
    ...(normalized.match(/calendar|meeting|appointment|book/) ? ["google-calendar", "calendly"] : []),
    ...(normalized.match(/payment|invoice|charge|stripe/) ? ["stripe", "stripe-api"] : []),
    ...(normalized.match(/form|lead capture|submission/) ? ["typeform", "tally"] : []),
    ...(normalized.match(/hubspot|crm|pipeline/) ? ["hubspot", "salesforce", "airtable"] : []),
  ];
  const chosen = connectors.find((connector) => likelyKeys.includes(connector.key));
  return {
    title: "Review automation proposal",
    summary: "A reviewable workflow has been prepared. No external action will be performed until a person approves it and the required connector is securely connected.",
    requestedOutcome: prompt,
    trigger: { type: "new_contact", label: "When a matching CRM event occurs" },
    conditions: [],
    actions: [{ type: "create_task", label: "Create a follow-up task", policy: "automatic", requiresApproval: false }],
    requiredConnectors: chosen ? [{ key: chosen.key, label: chosen.label, reason: `This request can use ${chosen.label} when it is authorized for this workspace.`, status: chosen.isReady ? "ready" : "needs_connection", connectionMode: chosen.connectionMode, guidance: chosen.guidance }] : [],
    approvalRequired: false,
    riskNotes: ["Choose an action policy before activating this draft. External work still needs a live authorized connector."],
    ...(includeContentDraft ? { contentDraft: { title: "Draft for review", body: prompt, channels: ["Review before selecting a delivery channel"] } } : {}),
  };
}

export async function createAssistantProposal(input: { prompt: string; includeContentDraft: boolean; context?: string; connectors?: AssistantConnectorContext[] }): Promise<AssistantProposal> {
  const connectors = input.connectors ?? [];
  const system = `You are Vintage Automations' agency workflow architect. Turn a business request into a concise CRM automation proposal. For each action choose policy: automatic for low-risk internal work such as creating a task or audit event; approval for any communication, external call, payment-like action, deletion, or material record change; excluded only if the request mentions an action that should be intentionally left out. Set requiresApproval to true exactly when policy is approval. Set approvalRequired to true only when at least one included action requires approval. Recommend a connector only when it materially helps the request. Use only a connector key supplied in the workspace connector list and copy its exact label, status, connectionMode, and guidance. Mark a supplied ready connector as ready; otherwise mark it needs_connection. Do not claim an unavailable connector can run, and do not execute anything. Use only the supplied action types. Include a contentDraft only if requested.`;
  try {
    const result = await invokeLLM({
      messages: [{ role: "system", content: system }, { role: "user", content: `Request: ${input.prompt}\nContext: ${input.context ?? "No additional context"}\nWorkspace connectors: ${JSON.stringify(connectors)}\nInclude content draft: ${input.includeContentDraft}` }],
      outputSchema: { name: "approval_first_workflow", schema: proposalSchema, strict: true },
      maxTokens: [REDACTED_CREDENTIAL]
    });
    const content = result.choices[0]?.message.content;
    const raw = typeof content === "string" ? content : "";
    const parsed = JSON.parse(raw) as AssistantProposal;
    const safeActions = parsed.actions.map((action) => {
      const policy: AssistantActionPolicy = ["automatic", "approval", "excluded"].includes(action.policy) ? action.policy : "approval";
      return { ...action, policy, requiresApproval: policy === "approval" };
    });
    const connectorByKey = new Map(connectors.map((connector) => [connector.key, connector]));
    const safeConnectors = parsed.requiredConnectors.map((connector) => {
      const current = connectorByKey.get(connector.key);
      if (!current) return { ...connector, status: connector.status === "ready" ? "needs_connection" as const : connector.status };
      return { key: current.key, label: current.label, reason: connector.reason, status: current.isReady ? "ready" as const : "needs_connection" as const, connectionMode: current.connectionMode, guidance: current.guidance };
    });
    return { ...parsed, approvalRequired: safeActions.some((action) => action.policy === "approval"), actions: safeActions, requiredConnectors: safeConnectors };
  } catch (error) {
    console.warn("AI proposal fallback", error instanceof Error ? error.message : error);
    return fallbackProposal(input.prompt, input.includeContentDraft, connectors);
  }
}
```


==================================================
FILE: /server/automation-worker.ts
FILENAME: automation-worker.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { processCRMJobQueue, processDueCRMAutomationSchedules, processDueSocialApprovalReminders, processDueSocialPostSchedules, processSocialReportingFreshness } from "./db";

let workerTimer: ReturnType<typeof setInterval> | null = null;
let workerBusy = false;

async function runQueueSweep() {
  if (workerBusy) return;
  workerBusy = true;
  try {
    const schedules = await processDueCRMAutomationSchedules(12);
    const socialSchedules = await processDueSocialPostSchedules(12);
    const socialReminders = await processDueSocialApprovalReminders(24);
    const reportingFreshness = await processSocialReportingFreshness(24);
    const result = await processCRMJobQueue(12);
    if (result.processed > 0 || schedules.scheduled > 0 || socialSchedules.queued > 0 || socialReminders.due > 0 || reportingFreshness.stale > 0) {
      console.info("[automation-worker] queue sweep", { ...result, ...schedules, socialQueued: socialSchedules.queued, socialRemindersDue: socialReminders.due, reportingStale: reportingFreshness.stale });
    }
  } catch (error) {
    console.error("[automation-worker] queue sweep failed", error);
  } finally {
    workerBusy = false;
  }
}

/**
 * The reserved deployment keeps this single process available 24/7. The worker is idempotent,
 * so the same code remains safe on development and request-scaled environments.
 */
export function startAutomationWorker() {
  if (workerTimer) return;
  void runQueueSweep();
  workerTimer = setInterval(() => void runQueueSweep(), 30_000);
  console.info("[automation-worker] started with a 30-second queue sweep");
}
```


==================================================
FILE: /server/connector-oauth-routes.ts
FILENAME: connector-oauth-routes.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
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
```


==================================================
FILE: /server/connector-oauth.ts
FILENAME: connector-oauth.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { createHash, randomBytes } from "node:crypto";

export type DirectOAuthProviderKey = "gmail" | "google-calendar" | "hubspot";

export type DirectOAuthProvider = {
  key: DirectOAuthProviderKey;
  label: string;
  provider: "google" | "hubspot";
  authorizationEndpoint: string;
  tokenEndpoint: [REDACTED_CREDENTIAL]
  scopes: string[];
  clientId: string;
  clientSecret: [REDACTED_CREDENTIAL]
};

export type ConnectorOAuthEnvironment = {
  googleClientId: string;
  googleClientSecret: [REDACTED_CREDENTIAL]
  hubSpotClientId: string;
  hubSpotClientSecret: [REDACTED_CREDENTIAL]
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
```


==================================================
FILE: /server/db.ts
FILENAME: db.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { and, asc, desc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { createCipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { drizzle } from "drizzle-orm/mysql2";
import {
  crmActivities,
  crmAIProposals,
  crmAuditLogs,
  crmAutomationJobs,
  crmAutomationRules,
  crmAutomationRuns,
  crmConnectorCredentialVault,
  crmConnectorInstallations,
  crmConnectorOAuthStates,
  crmContacts,
  crmDeadLetterQueue,
  crmDeals,
  crmFollowUps,
  crmImportBatches,
  crmJobQueue,
  crmOrgInvitations,
  crmOrgMembers,
  crmOrganizations,
  crmSocialAccounts,
  crmSocialApprovalReminders,
  crmSocialCampaignBriefs,
  crmSocialCampaigns,
  crmSocialContentTemplates,
  crmSocialEngagements,
  crmSocialMediaAssets,
  crmSocialMetrics,
  crmSocialPostAssets,
  crmSocialPostApprovals,
  crmSocialPosts,
  crmSocialProviderEvents,
  crmSocialReportingSyncs,
  crmTasks,
  crmWebhookEndpoints,
  InsertUser,
  users,
  type CRMOrgMember,
  type CRMOrganization,
} from "../drizzle/schema";
import { getActivityVolumeByDay, getDealStageAnalytics } from "../lib/deal-analytics";
import { getNextAutomationSchedule, matchesAutomationConditions, type AutomationCondition } from "../lib/automation-rule-engine";
import { buildContactImportPreview } from "../lib/csv-import";
import { VINTAGE_CONNECTOR_CATALOG } from "../lib/connector-catalog";
import { evaluateSocialDeliveryReadiness } from "../lib/social-delivery-policy";
import { getSocialProviderForConnector, getSocialProviderProfile } from "../lib/social-provider-profiles";
import { decodeSocialAssetBase64, isSupportedSocialAssetMimeType, normalizeSocialAssetFileName } from "../lib/social-asset-policy";
import { ENV } from "./_core/env";
import { buildProviderAuthorizationUrl, createOAuthState, getConnectorOAuthRedirectUri, getDirectOAuthProvider, hashOAuthState, isSafeConnectorReturnUrl, providerIsConfigured, type DirectOAuthProviderKey } from "./connector-oauth";
import { storagePut } from "./storage";

let _db: ReturnType<typeof drizzle> | null = null;

export type CRMRole = "owner" | "admin" | "member" | "viewer";
type CRMActor = { userId: number; organization: CRMOrganization; membership: CRMOrgMember };
type DealStage = "New Lead" | "Contacted" | "Qualified" | "Proposal Sent" | "Won" | "Lost";
type AutomationTrigger = "new_contact" | "deal_stage_change" | "task_overdue" | "form_submission" | "webhook" | "schedule";
export type AutomationActionPolicy = "automatic" | "approval" | "excluded";
type AutomationAction = { type: "record_audit" | "create_task" | "move_deal" | "send_follow_up" | "call_webhook"; label?: string; value?: string; policy?: AutomationActionPolicy; requiresApproval?: boolean };
type AutomationRuleInput = { name: string; description?: string; status?: "draft" | "active" | "paused"; triggerType: AutomationTrigger; conditions: AutomationCondition[]; actions: AutomationAction[]; requiresApproval: boolean; scheduleCron?: string };
type ConnectorConnectionMode = "manus_api" | "server_secret" | "provider_oauth" | "webhook";
export const SOCIAL_PLATFORM_VALUES = ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORM_VALUES)[number];
type SocialPostFormat = "text" | "image" | "carousel" | "video" | "story" | "reel" | "short";
type SocialCampaignObjective = "awareness" | "engagement" | "traffic" | "leads" | "sales" | "retention";
type SocialCampaignStatus = "draft" | "active" | "paused" | "completed" | "archived";
type SocialEngagementType = "comment" | "message" | "mention" | "reply" | "review";
type SocialEngagementPriority = "low" | "normal" | "high" | "urgent";
type SocialEngagementStatus = "new" | "open" | "responded" | "resolved" | "archived";
type SocialAssetKind = "image" | "video" | "document";

const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  threads: "Threads",
};

const roleRank: Record<CRMRole, number> = { viewer: 1, member: 2, admin: 3, owner: 4 };

// Lazily create the drizzle instance so local tooling can run without a database.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (!Object.keys(updateSet).length) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

function workspaceSlug(userId: number) {
  return `vintage-workspace-${userId}`;
}

async function backfillLegacyCRMRecords(userId: number, organizationId: number) {
  const db = await requireDb();
  await Promise.all([
    db.update(crmContacts).set({ organizationId, ownerUserId: userId }).where(and(eq(crmContacts.userId, userId), isNull(crmContacts.organizationId))),
    db.update(crmDeals).set({ organizationId, ownerUserId: userId }).where(and(eq(crmDeals.userId, userId), isNull(crmDeals.organizationId))),
    db.update(crmTasks).set({ organizationId, ownerUserId: userId }).where(and(eq(crmTasks.userId, userId), isNull(crmTasks.organizationId))),
    db.update(crmActivities).set({ organizationId, actorUserId: userId }).where(and(eq(crmActivities.userId, userId), isNull(crmActivities.organizationId))),
    db.update(crmFollowUps).set({ organizationId, createdByUserId: userId }).where(and(eq(crmFollowUps.userId, userId), isNull(crmFollowUps.organizationId))),
  ]);
}

/** Creates one private organization for legacy workspaces, then scopes historical records into it. */
export async function ensureCRMOrganization(userId: number): Promise<CRMActor> {
  const db = await requireDb();
  const memberships = await db
    .select({ membership: crmOrgMembers, organization: crmOrganizations })
    .from(crmOrgMembers)
    .innerJoin(crmOrganizations, eq(crmOrgMembers.organizationId, crmOrganizations.id))
    .where(eq(crmOrgMembers.userId, userId))
    .orderBy(asc(crmOrgMembers.id))
    .limit(1);

  if (memberships[0]) {
    const actor: CRMActor = { userId, membership: memberships[0].membership, organization: memberships[0].organization };
    if (actor.membership.status !== "active") throw new Error("Your organization access is not active");
    await backfillLegacyCRMRecords(userId, actor.organization.id);
    return actor;
  }

  const created = await db.insert(crmOrganizations).values({
    name: "My Vintage Workspace",
    slug: workspaceSlug(userId),
    createdByUserId: userId,
  });
  const organizationId = Number(created[0].insertId);
  await db.insert(crmOrgMembers).values({
    organizationId,
    userId,
    role: "owner",
    status: "active",
    joinedAt: new Date(),
  });
  await backfillLegacyCRMRecords(userId, organizationId);
  const organization = (await db.select().from(crmOrganizations).where(eq(crmOrganizations.id, organizationId)).limit(1))[0];
  const membership = (await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, organizationId), eq(crmOrgMembers.userId, userId))).limit(1))[0];
  return { userId, organization, membership };
}

async function requireCRMAccess(userId: number, minimumRole: CRMRole = "viewer"): Promise<CRMActor> {
  const actor = await ensureCRMOrganization(userId);
  if (roleRank[actor.membership.role as CRMRole] < roleRank[minimumRole]) {
    await writeAuditLog(actor, {
      action: "authorization.denied",
      entityType: "organization",
      entityId: String(actor.organization.id),
      outcome: "denied",
      detail: `A ${actor.membership.role} attempted an action requiring ${minimumRole} access.`,
    });
    throw new Error("You do not have permission to perform this action");
  }
  return actor;
}

/** Resolves a caller's active workspace for organization-scoped tRPC procedures. */
export async function getCRMAccessContext(userId: number) {
  return requireCRMAccess(userId, "viewer");
}

async function writeAuditLog(actor: CRMActor, event: {
  action: string;
  entityType: string;
  entityId?: string | number | null;
  outcome: "allowed" | "denied" | "succeeded" | "failed" | "queued";
  detail: string;
  metadata?: unknown;
  actorType?: "user" | "system" | "webhook";
  actorUserId?: number | null;
}) {
  const db = await requireDb();
  await db.insert(crmAuditLogs).values({
    organizationId: actor.organization.id,
    actorUserId: event.actorUserId === undefined ? actor.userId : event.actorUserId,
    actorType: event.actorType ?? "user",
    entityType: event.entityType,
    entityId: event.entityId === undefined || event.entityId === null ? null : String(event.entityId),
    action: event.action,
    outcome: event.outcome,
    detail: event.detail,
    metadata: event.metadata === undefined ? null : JSON.stringify(event.metadata),
  });
}

async function addActivity(actor: CRMActor, activity: {
  contactId?: number | null;
  dealId?: number | null;
  taskId?: number | null;
  followUpId?: number | null;
  eventType: string;
  title: string;
  detail: string;
}) {
  const db = await requireDb();
  await db.insert(crmActivities).values({
    userId: actor.userId,
    organizationId: actor.organization.id,
    actorUserId: actor.userId,
    ...activity,
  });
}

type CRMContactInput = {
  name: string;
  role: string;
  company: string;
  email: string;
  phone?: string | null;
  tags: string[];
  nextAction: string;
  summary: string;
};

function contactInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

export async function ensureCRMWorkspace(userId: number) {
  const actor = await ensureCRMOrganization(userId);
  const db = await requireDb();
  const existing = await db.select({ id: crmContacts.id }).from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id)).limit(1);
  if (existing.length) return actor;

  await db.insert(crmContacts).values([
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Maya Haddad", initials: "MH", role: "Founder", company: "Northstar Studio", email: "maya@northstar.studio", phone: "+1 415 555 0189", tags: JSON.stringify(["Priority", "Warm lead"]), lastActivity: "Proposal opened yesterday", nextAction: "Send a concise follow-up before 4:00 PM", summary: "Maya has opened the proposal twice and asked about onboarding timing. The account is a strong fit for the Growth Retainer." },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Tomas Reed", initials: "TR", role: "Marketing Director", company: "Bramble & Co.", email: "tomas@bramble.co", phone: "+1 206 555 0194", tags: JSON.stringify(["Qualified", "Inbound"]), lastActivity: "Booked a discovery call", nextAction: "Prepare the automation discovery agenda", summary: "Tomas is evaluating CRM consolidation for a small marketing team. The next meeting is the decision point for qualification." },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Nia Okafor", initials: "NO", role: "Operations Lead", company: "Cinder House", email: "nia@cinderhouse.co", phone: "+1 312 555 0148", tags: JSON.stringify(["Customer", "Expansion"]), lastActivity: "Shared a new intake workflow", nextAction: "Review requested workflow changes", summary: "Nia is an active customer with a potential expansion opportunity around lead routing and follow-up governance." },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Oliver Grant", initials: "OG", role: "Owner", company: "Cove Digital", email: "oliver@covedigital.io", phone: "+1 646 555 0127", tags: JSON.stringify(["New lead"]), lastActivity: "Completed the lead form", nextAction: "Assign an owner and make first contact", summary: "Oliver is a new inbound lead interested in a branded client portal and automated prospect follow-up." },
  ]);

  const contacts = await db.select().from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id));
  const byEmail = new Map(contacts.map((contact) => [contact.email, contact]));
  await db.insert(crmDeals).values([
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("maya@northstar.studio")!.id, name: "Growth Retainer", company: "Northstar Studio", value: 8400, owner: "E. Vin", stage: "Proposal Sent", nextAction: "Follow up on proposal" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("tomas@bramble.co")!.id, name: "CRM Consolidation", company: "Bramble & Co.", value: 4800, owner: "E. Vin", stage: "Qualified", nextAction: "Run discovery call" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("nia@cinderhouse.co")!.id, name: "Workflow Expansion", company: "Cinder House", value: 3200, owner: "L. Chen", stage: "Contacted", nextAction: "Review scope change" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("oliver@covedigital.io")!.id, name: "Agency OS Discovery", company: "Cove Digital", value: 6200, owner: "Unassigned", stage: "New Lead", nextAction: "Assign account owner" },
  ]);
  const deals = await db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id));
  const byName = new Map(deals.map((deal) => [deal.name, deal]));
  await db.insert(crmTasks).values([
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("maya@northstar.studio")!.id, dealId: byName.get("Growth Retainer")!.id, title: "Follow up on Growth Retainer proposal", owner: "E. Vin", dueLabel: "Overdue · 1 day", status: "overdue" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("tomas@bramble.co")!.id, dealId: byName.get("CRM Consolidation")!.id, title: "Prepare automation discovery agenda", owner: "E. Vin", dueLabel: "Today · 2:30 PM", status: "today" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("nia@cinderhouse.co")!.id, dealId: byName.get("Workflow Expansion")!.id, title: "Review workflow expansion scope", owner: "L. Chen", dueLabel: "Tomorrow", status: "upcoming" },
  ]);
  await addActivity(actor, { eventType: "workspace_created", title: "Vintage CRM workspace ready", detail: "Your initial contacts, deals, and follow-ups are available." });
  await writeAuditLog(actor, { action: "workspace.created", entityType: "organization", entityId: actor.organization.id, outcome: "succeeded", detail: "The initial CRM workspace records were created." });
  return actor;
}

export async function getCRMWorkspace(userId: number) {
  const actor = await ensureCRMWorkspace(userId);
  const db = await requireDb();
  const [contacts, deals, tasks, activities, followUps, members] = await Promise.all([
    db.select().from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id)).orderBy(desc(crmContacts.updatedAt)),
    db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id)).orderBy(desc(crmDeals.updatedAt)),
    db.select().from(crmTasks).where(eq(crmTasks.organizationId, actor.organization.id)).orderBy(desc(crmTasks.updatedAt)),
    db.select().from(crmActivities).where(eq(crmActivities.organizationId, actor.organization.id)).orderBy(desc(crmActivities.createdAt)).limit(120),
    db.select().from(crmFollowUps).where(eq(crmFollowUps.organizationId, actor.organization.id)).orderBy(desc(crmFollowUps.updatedAt)),
    db.select({ id: crmOrgMembers.id, userId: crmOrgMembers.userId, role: crmOrgMembers.role, status: crmOrgMembers.status, name: users.name, email: users.email })
      .from(crmOrgMembers).leftJoin(users, eq(crmOrgMembers.userId, users.id))
      .where(eq(crmOrgMembers.organizationId, actor.organization.id)).orderBy(asc(crmOrgMembers.id)),
  ]);
  return { organization: actor.organization, membership: actor.membership, members, contacts, deals, tasks, activities, followUps };
}

export async function getCRMActionSignals(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [contacts, deals, tasks] = await Promise.all([
    db.select().from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id)).orderBy(desc(crmContacts.updatedAt)),
    db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id)).orderBy(desc(crmDeals.updatedAt)),
    db.select().from(crmTasks).where(eq(crmTasks.organizationId, actor.organization.id)).orderBy(desc(crmTasks.updatedAt)),
  ]);
  const now = Date.now();
  const dealsByContact = new Map<number, typeof deals>();
  const tasksByContact = new Map<number, typeof tasks>();
  deals.forEach((deal) => { if (deal.contactId) dealsByContact.set(deal.contactId, [...(dealsByContact.get(deal.contactId) ?? []), deal]); });
  tasks.forEach((task) => tasksByContact.set(task.contactId, [...(tasksByContact.get(task.contactId) ?? []), task]));
  const scored = contacts.map((contact) => {
    const contactDeals = dealsByContact.get(contact.id) ?? [];
    const contactTasks = tasksByContact.get(contact.id) ?? [];
    const reasons: string[] = [];
    let score = 30;
    const activeDeal = contactDeals.find((deal) => !["Won", "Lost"].includes(deal.stage));
    if (activeDeal?.stage === "Proposal Sent") { score += 32; reasons.push("Proposal is awaiting a decision"); }
    else if (activeDeal?.stage === "Qualified") { score += 24; reasons.push("Qualified opportunity is ready for a next step"); }
    else if (activeDeal?.stage === "Contacted") { score += 14; reasons.push("Lead has already been contacted"); }
    else if (activeDeal?.stage === "New Lead") { score += 8; reasons.push("New lead is in the pipeline"); }
    const overdue = contactTasks.filter((task) => task.status === "overdue");
    if (overdue.length) { score += 12; reasons.push(`${overdue.length} overdue follow-up${overdue.length === 1 ? "" : "s"}`); }
    const updatedDaysAgo = Math.floor((now - contact.updatedAt.getTime()) / 86_400_000);
    if (updatedDaysAgo <= 3) score += 10;
    if (updatedDaysAgo >= 14) reasons.push(`No CRM update for ${updatedDaysAgo} days`);
    const atRisk = Boolean(overdue.length || (activeDeal && updatedDaysAgo >= 14) || activeDeal?.stage === "Proposal Sent" && updatedDaysAgo >= 7);
    const nextAction = overdue[0]?.title || activeDeal?.nextAction || contact.nextAction;
    return { contactId: contact.id, contactName: contact.name, company: contact.company, score: Math.max(0, Math.min(100, score)), atRisk, nextAction, reasons, stage: activeDeal?.stage ?? null, updatedDaysAgo };
  }).sort((a, b) => b.score - a.score);
  const atRisk = scored.filter((item) => item.atRisk).sort((a, b) => b.updatedDaysAgo - a.updatedDaysAgo).slice(0, 8);
  const averageLeadScore = scored.length ? Math.round(scored.reduce((sum, item) => sum + item.score, 0) / scored.length) : 0;
  return { averageLeadScore, prioritizedContacts: scored.length, nextBestActions: scored.slice(0, 5), atRisk, methodology: "Score uses current deal stage, overdue tasks, and recency of CRM updates. It is a transparent prioritization signal, not a prediction." };
}

export async function createCRMContact(userId: number, data: CRMContactInput) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const result = await db.insert(crmContacts).values({ userId, organizationId: actor.organization.id, ownerUserId: userId, name: data.name, initials: contactInitials(data.name), role: data.role, company: data.company, email: data.email, phone: data.phone || null, tags: JSON.stringify(data.tags), lastActivity: "Contact created just now", nextAction: data.nextAction, summary: data.summary });
  const id = Number(result[0].insertId);
  await addActivity(actor, { contactId: id, eventType: "contact_created", title: "Contact created", detail: `${data.name} was added to ${data.company}.` });
  await writeAuditLog(actor, { action: "contact.create", entityType: "contact", entityId: id, outcome: "succeeded", detail: `${data.name} was created.` });
  await dispatchAutomationRules(actor, "new_contact", { contactId: id, name: data.name, company: data.company, email: data.email, tags: data.tags });
  return { id };
}

export async function updateCRMContact(userId: number, id: number, data: Partial<CRMContactInput>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const current = await db.select().from(crmContacts).where(and(eq(crmContacts.id, id), eq(crmContacts.organizationId, actor.organization.id))).limit(1);
  if (!current.length) throw new Error("Contact not found");
  const { tags, phone, ...fields } = data;
  await db.update(crmContacts).set({ ...fields, ...(data.name ? { initials: contactInitials(data.name) } : {}), ...(tags ? { tags: JSON.stringify(tags) } : {}), ...(phone !== undefined ? { phone: phone || null } : {}), lastActivity: "Contact updated just now" }).where(and(eq(crmContacts.id, id), eq(crmContacts.organizationId, actor.organization.id)));
  await addActivity(actor, { contactId: id, eventType: "contact_updated", title: "Contact updated", detail: `${data.name ?? current[0].name} details were updated.` });
  await writeAuditLog(actor, { action: "contact.update", entityType: "contact", entityId: id, outcome: "succeeded", detail: `${data.name ?? current[0].name} was updated.` });
  return { success: true };
}

export async function createCRMDeal(userId: number, data: { contactId?: number; name: string; company: string; value: number; owner: string; stage: DealStage; nextAction: string }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  if (data.contactId) {
    const contact = await db.select({ id: crmContacts.id }).from(crmContacts).where(and(eq(crmContacts.id, data.contactId), eq(crmContacts.organizationId, actor.organization.id))).limit(1);
    if (!contact.length) throw new Error("Contact not found");
  }
  const result = await db.insert(crmDeals).values({ userId, organizationId: actor.organization.id, ownerUserId: userId, ...data });
  const id = Number(result[0].insertId);
  await addActivity(actor, { contactId: data.contactId, dealId: id, eventType: "deal_created", title: "Deal created", detail: `${data.name} was added to ${data.stage}.` });
  await writeAuditLog(actor, { action: "deal.create", entityType: "deal", entityId: id, outcome: "succeeded", detail: `${data.name} was created in ${data.stage}.` });
  return { id };
}

export async function updateCRMDeal(userId: number, id: number, data: Partial<{ name: string; company: string; value: number; owner: string; stage: DealStage; nextAction: string }>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const current = await db.select().from(crmDeals).where(and(eq(crmDeals.id, id), eq(crmDeals.organizationId, actor.organization.id))).limit(1);
  if (!current.length) throw new Error("Deal not found");
  await db.update(crmDeals).set(data).where(and(eq(crmDeals.id, id), eq(crmDeals.organizationId, actor.organization.id)));
  const stageChanged = data.stage && data.stage !== current[0].stage;
  await addActivity(actor, { contactId: current[0].contactId, dealId: id, eventType: stageChanged ? "stage_changed" : "deal_updated", title: stageChanged ? "Deal stage changed" : "Deal updated", detail: stageChanged ? `${current[0].name} moved from ${current[0].stage} to ${data.stage}.` : `${current[0].name} details were updated.` });
  await writeAuditLog(actor, { action: stageChanged ? "deal.stage_change" : "deal.update", entityType: "deal", entityId: id, outcome: "succeeded", detail: stageChanged ? `${current[0].name} moved from ${current[0].stage} to ${data.stage}.` : `${current[0].name} was updated.` });
  if (stageChanged) await dispatchAutomationRules(actor, "deal_stage_change", { dealId: id, contactId: current[0].contactId, name: current[0].name, company: current[0].company, fromStage: current[0].stage, stage: data.stage });
  return { success: true };
}

export async function completeCRMTask(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const task = await db.select().from(crmTasks).where(and(eq(crmTasks.id, id), eq(crmTasks.organizationId, actor.organization.id))).limit(1);
  if (!task.length) throw new Error("Task not found");
  await db.update(crmTasks).set({ status: "complete", dueLabel: "Completed just now" }).where(and(eq(crmTasks.id, id), eq(crmTasks.organizationId, actor.organization.id)));
  await addActivity(actor, { contactId: task[0].contactId, dealId: task[0].dealId, taskId: id, eventType: "task_completed", title: "Task completed", detail: task[0].title });
  await writeAuditLog(actor, { action: "task.complete", entityType: "task", entityId: id, outcome: "succeeded", detail: `${task[0].title} was completed.` });
  return { success: true };
}

export async function createCRMFollowUp(userId: number, data: { contactId: number; dealId?: number; channel: "gmail" | "whatsapp"; recipient: string; subject?: string; message: string }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const contact = await db.select({ id: crmContacts.id }).from(crmContacts).where(and(eq(crmContacts.id, data.contactId), eq(crmContacts.organizationId, actor.organization.id))).limit(1);
  if (!contact.length) throw new Error("Contact not found");
  const result = await db.insert(crmFollowUps).values({ userId, organizationId: actor.organization.id, createdByUserId: userId, ...data });
  const id = Number(result[0].insertId);
  await addActivity(actor, { contactId: data.contactId, dealId: data.dealId, followUpId: id, eventType: "follow_up_created", title: "Follow-up queued for review", detail: `A ${data.channel === "gmail" ? "Gmail" : "WhatsApp"} draft is awaiting approval.` });
  await writeAuditLog(actor, { action: "follow_up.queue", entityType: "follow_up", entityId: id, outcome: "queued", detail: `A ${data.channel} follow-up draft was created and requires human review.` });
  return { id };
}

export async function setCRMFollowUpStatus(userId: number, id: number, status: "approved" | "rejected", message?: string) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const followUp = await db.select().from(crmFollowUps).where(and(eq(crmFollowUps.id, id), eq(crmFollowUps.organizationId, actor.organization.id))).limit(1);
  if (!followUp.length) throw new Error("Follow-up not found");
  await db.update(crmFollowUps).set({ status, ...(message ? { message } : {}), ...(status === "approved" ? { approvedByUserId: userId } : {}) }).where(and(eq(crmFollowUps.id, id), eq(crmFollowUps.organizationId, actor.organization.id)));
  await addActivity(actor, { contactId: followUp[0].contactId, dealId: followUp[0].dealId, followUpId: id, eventType: `follow_up_${status}`, title: `Follow-up ${status}`, detail: status === "approved" ? "The draft is approved and waits for a configured delivery provider." : "The draft was rejected and will not be delivered." });
  await writeAuditLog(actor, { action: `follow_up.${status}`, entityType: "follow_up", entityId: id, outcome: "succeeded", detail: `The ${followUp[0].channel} follow-up was ${status}.` });
  return { success: true };
}

export async function getCRMOrganization(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [members, invitations] = await Promise.all([
    db.select({ id: crmOrgMembers.id, userId: crmOrgMembers.userId, role: crmOrgMembers.role, status: crmOrgMembers.status, name: users.name, email: users.email, joinedAt: crmOrgMembers.joinedAt })
      .from(crmOrgMembers).leftJoin(users, eq(crmOrgMembers.userId, users.id)).where(eq(crmOrgMembers.organizationId, actor.organization.id)).orderBy(asc(crmOrgMembers.id)),
    roleRank[actor.membership.role as CRMRole] >= roleRank.admin
      ? db.select().from(crmOrgInvitations).where(eq(crmOrgInvitations.organizationId, actor.organization.id)).orderBy(desc(crmOrgInvitations.createdAt))
      : Promise.resolve([]),
  ]);
  return { organization: actor.organization, membership: actor.membership, members, invitations };
}

export async function inviteCRMMember(userId: number, data: { email: string; role: "admin" | "member" | "viewer" }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const email = data.email.trim().toLowerCase();
  const duplicate = await db.select({ id: crmOrgInvitations.id }).from(crmOrgInvitations).where(and(eq(crmOrgInvitations.organizationId, actor.organization.id), eq(crmOrgInvitations.email, email), eq(crmOrgInvitations.status, "pending"))).limit(1);
  if (duplicate.length) throw new Error("A pending invitation already exists for this email");
  const token = `${crypto.randomUUID().replace(/-/g, "")}${crypto.randomUUID().replace(/-/g, "")}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const result = await db.insert(crmOrgInvitations).values({ organizationId: actor.organization.id, email, role: data.role, token, invitedByUserId: userId, expiresAt });
  const id = Number(result[0].insertId);
  await writeAuditLog(actor, { action: "member.invite", entityType: "invitation", entityId: id, outcome: "queued", detail: `${email} was invited as a ${data.role}.`, metadata: { email, role: data.role } });
  return { id, expiresAt, invitationToken: token, invitationPath: `/team/accept?token=${encodeURIComponent(token)}` };
}

export async function updateCRMMemberRole(userId: number, memberId: number, role: "admin" | "member" | "viewer") {
  const actor = await requireCRMAccess(userId, "owner");
  const db = await requireDb();
  const member = await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.id, memberId), eq(crmOrgMembers.organizationId, actor.organization.id))).limit(1);
  if (!member.length) throw new Error("Member not found");
  if (member[0].role === "owner") throw new Error("The workspace owner role cannot be changed here");
  await db.update(crmOrgMembers).set({ role }).where(eq(crmOrgMembers.id, memberId));
  await writeAuditLog(actor, { action: "member.role_update", entityType: "member", entityId: memberId, outcome: "succeeded", detail: `Member ${member[0].userId} is now a ${role}.` });
  return { success: true };
}

export async function acceptCRMInvitation(userId: number, token: string) {
  const db = await requireDb();
  const user = (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0];
  if (!user?.email) throw new Error("A verified email address is required to accept an invitation");
  const invite = (await db.select().from(crmOrgInvitations).where(eq(crmOrgInvitations.token, token)).limit(1))[0];
  if (!invite || invite.status !== "pending") throw new Error("Invitation is not available");
  if (invite.expiresAt.getTime() < Date.now()) {
    await db.update(crmOrgInvitations).set({ status: "expired" }).where(eq(crmOrgInvitations.id, invite.id));
    throw new Error("Invitation has expired");
  }
  if (invite.email.toLowerCase() !== user.email.toLowerCase()) throw new Error("This invitation was issued for a different email address");
  await db.insert(crmOrgMembers).values({ organizationId: invite.organizationId, userId, role: invite.role, status: "active", invitedByUserId: invite.invitedByUserId, joinedAt: new Date() }).onDuplicateKeyUpdate({ set: { role: invite.role, status: "active", joinedAt: new Date() } });
  await db.update(crmOrgInvitations).set({ status: "accepted", acceptedByUserId: userId }).where(eq(crmOrgInvitations.id, invite.id));
  const actor = await ensureCRMOrganization(userId);
  await writeAuditLog(actor, { action: "invitation.accept", entityType: "invitation", entityId: invite.id, outcome: "succeeded", detail: `${user.email} joined the organization.` });
  return { success: true, organizationId: invite.organizationId };
}

export async function getCRMAuditLog(userId: number, limit = 80) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  return db.select().from(crmAuditLogs).where(eq(crmAuditLogs.organizationId, actor.organization.id)).orderBy(desc(crmAuditLogs.createdAt)).limit(Math.min(Math.max(limit, 1), 200));
}

export async function getCRMAutomationWorkspace(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [rules, runs, jobs, deadLetters] = await Promise.all([
    db.select().from(crmAutomationRules).where(eq(crmAutomationRules.organizationId, actor.organization.id)).orderBy(desc(crmAutomationRules.updatedAt)),
    db.select().from(crmAutomationRuns).where(eq(crmAutomationRuns.organizationId, actor.organization.id)).orderBy(desc(crmAutomationRuns.createdAt)).limit(80),
    db.select().from(crmJobQueue).where(eq(crmJobQueue.organizationId, actor.organization.id)).orderBy(desc(crmJobQueue.createdAt)).limit(80),
    db.select().from(crmDeadLetterQueue).where(eq(crmDeadLetterQueue.organizationId, actor.organization.id)).orderBy(desc(crmDeadLetterQueue.createdAt)).limit(80),
  ]);
  return { organization: actor.organization, membership: actor.membership, rules, runs, jobs, deadLetters };
}

function parseAutomationJSON<T>(value: string, fallback: T): T {
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

function actionNeedsApproval(action: AutomationAction, ruleRequiresApproval: boolean) {
  if (action.policy === "automatic" || action.policy === "excluded") return false;
  if (action.policy === "approval") return true;
  return ruleRequiresApproval || action.requiresApproval === true || action.type === "send_follow_up" || action.type === "call_webhook";
}

async function dispatchAutomationRules(actor: CRMActor, triggerType: AutomationTrigger, snapshot: Record<string, unknown>, explicitRuleId?: number, skipConditions = false) {
  const db = await requireDb();
  const candidates = explicitRuleId
    ? await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.organizationId, actor.organization.id), eq(crmAutomationRules.id, explicitRuleId)))
    : await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.organizationId, actor.organization.id), eq(crmAutomationRules.triggerType, triggerType), eq(crmAutomationRules.status, "active")));
  const results: Array<{ ruleId: number; runId: number; queuedJobs: number }> = [];
  for (const rule of candidates) {
    const conditions = parseAutomationJSON<AutomationCondition[]>(rule.conditions, []);
    const actions = parseAutomationJSON<AutomationAction[]>(rule.actions, []).filter((action) => action.policy !== "excluded");
    if (!actions.length || (!skipConditions && !matchesAutomationConditions(conditions, snapshot))) continue;
    const needsApproval = actions.some((action) => actionNeedsApproval(action, rule.requiresApproval));
    const runResult = await db.insert(crmAutomationRuns).values({ organizationId: actor.organization.id, ruleId: rule.id, initiatedByUserId: actor.userId, status: needsApproval ? "needs_approval" : "queued", triggerEvent: triggerType, inputSnapshot: JSON.stringify(snapshot), startedAt: new Date() });
    const runId = Number(runResult[0].insertId);
    for (const action of actions) await enqueueCRMJob({ organizationId: actor.organization.id, ruleId: rule.id, runId, actionType: action.type, payload: { action, snapshot, initiatedByUserId: actor.userId, ruleName: rule.name }, requiresApproval: actionNeedsApproval(action, rule.requiresApproval) });
    await db.update(crmAutomationRules).set({ lastRunAt: new Date() }).where(eq(crmAutomationRules.id, rule.id));
    await writeAuditLog(actor, { action: "automation.run.queue", entityType: "automation_rule", entityId: rule.id, outcome: needsApproval ? "queued" : "succeeded", detail: `${rule.name} matched a ${triggerType} event and queued ${actions.length} action${actions.length === 1 ? "" : "s"}.`, metadata: { runId, triggerType, needsApproval } });
    results.push({ ruleId: rule.id, runId, queuedJobs: actions.length });
  }
  return results;
}

export async function createCRMAutomationRule(userId: number, input: AutomationRuleInput) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const scheduleCron = input.triggerType === "schedule" ? input.scheduleCron ?? "0 * * * *" : null;
  const nextRunAt = input.status === "active" && scheduleCron ? getNextAutomationSchedule(scheduleCron) : null;
  const actions = input.actions.filter((action) => action.policy !== "excluded");
  const result = await db.insert(crmAutomationRules).values({ organizationId: actor.organization.id, createdByUserId: userId, updatedByUserId: userId, name: input.name, description: input.description?.trim() || null, status: input.status ?? "draft", triggerType: input.triggerType, conditions: JSON.stringify(input.conditions), actions: JSON.stringify(actions), requiresApproval: input.requiresApproval, scheduleCron, nextRunAt });
  const id = Number(result[0].insertId);
  if (scheduleCron) await db.insert(crmAutomationJobs).values({ organizationId: actor.organization.id, ruleId: id, jobKind: "schedule", cronExpression: scheduleCron, enabled: input.status === "active", nextExecutionAt: nextRunAt });
  await writeAuditLog(actor, { action: "automation.rule_create", entityType: "automation_rule", entityId: id, outcome: "succeeded", detail: `${input.name} was created as a ${input.status ?? "draft"} rule.`, metadata: { triggerType: input.triggerType, requiresApproval: input.requiresApproval } });
  return { id };
}

export async function updateCRMAutomationRule(userId: number, id: number, input: Partial<AutomationRuleInput>) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const current = (await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.id, id), eq(crmAutomationRules.organizationId, actor.organization.id))).limit(1))[0];
  if (!current) throw new Error("Automation rule not found");
  const triggerType = input.triggerType ?? current.triggerType;
  const scheduleCron = triggerType === "schedule" ? input.scheduleCron ?? current.scheduleCron ?? "0 * * * *" : null;
  const status = input.status ?? current.status;
  const nextRunAt = status === "active" && scheduleCron ? getNextAutomationSchedule(scheduleCron) : null;
  await db.update(crmAutomationRules).set({ ...(input.name ? { name: input.name } : {}), ...(input.description !== undefined ? { description: input.description?.trim() || null } : {}), ...(input.status ? { status: input.status } : {}), ...(input.triggerType ? { triggerType: input.triggerType } : {}), ...(input.conditions ? { conditions: JSON.stringify(input.conditions) } : {}), ...(input.actions ? { actions: JSON.stringify(input.actions.filter((action) => action.policy !== "excluded")) } : {}), ...(input.requiresApproval !== undefined ? { requiresApproval: input.requiresApproval } : {}), scheduleCron, nextRunAt, updatedByUserId: userId }).where(eq(crmAutomationRules.id, id));
  const scheduledRecord = (await db.select().from(crmAutomationJobs).where(and(eq(crmAutomationJobs.organizationId, actor.organization.id), eq(crmAutomationJobs.ruleId, id))).limit(1))[0];
  if (scheduleCron && scheduledRecord) await db.update(crmAutomationJobs).set({ cronExpression: scheduleCron, enabled: status === "active", nextExecutionAt: nextRunAt }).where(eq(crmAutomationJobs.id, scheduledRecord.id));
  else if (scheduleCron) await db.insert(crmAutomationJobs).values({ organizationId: actor.organization.id, ruleId: id, jobKind: "schedule", cronExpression: scheduleCron, enabled: status === "active", nextExecutionAt: nextRunAt });
  await writeAuditLog(actor, { action: "automation.rule_update", entityType: "automation_rule", entityId: id, outcome: "succeeded", detail: `${current.name} was updated.`, metadata: { status, triggerType } });
  return { success: true };
}

export async function runCRMAutomationRule(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const rule = (await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.id, id), eq(crmAutomationRules.organizationId, actor.organization.id))).limit(1))[0];
  if (!rule) throw new Error("Automation rule not found");
  const runs = await dispatchAutomationRules(actor, rule.triggerType, { source: "manual_test", ruleId: id, executedAt: new Date().toISOString() }, id, true);
  if (!runs.length) throw new Error("This rule did not queue a run. Check its actions and conditions.");
  return runs[0];
}

export async function previewCRMAutomationRule(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const rule = (await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.id, id), eq(crmAutomationRules.organizationId, actor.organization.id))).limit(1))[0];
  if (!rule) throw new Error("Automation rule not found");
  const conditions = parseAutomationJSON<AutomationCondition[]>(rule.conditions, []);
  const actions = parseAutomationJSON<AutomationAction[]>(rule.actions, []).filter((action) => action.policy !== "excluded");
  if (!actions.length) throw new Error("Add at least one included action before testing this workflow");
  const inputSnapshot = { source: "test_mode", ruleId: rule.id, previewedAt: new Date().toISOString() };
  const previewActions = actions.map((action) => {
    const requiresApproval = actionNeedsApproval(action, rule.requiresApproval);
    return {
      type: action.type,
      label: action.label ?? action.type.replace(/_/g, " "),
      policy: action.policy ?? (requiresApproval ? "approval" : "automatic"),
      requiresApproval,
      outcome: requiresApproval ? "would_wait_for_approval" : "would_run_automatically",
    };
  });
  await writeAuditLog(actor, { action: "automation.rule_preview", entityType: "automation_rule", entityId: rule.id, outcome: "succeeded", detail: `${rule.name} was tested in safe preview mode. No jobs or external actions were created.`, metadata: { actionCount: previewActions.length } });
  return { ruleId: rule.id, name: rule.name, status: rule.status, triggerType: rule.triggerType, conditions, inputSnapshot, actions: previewActions, noJobsCreated: true };
}

export async function approveCRMJob(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const job = (await db.select().from(crmJobQueue).where(and(eq(crmJobQueue.id, id), eq(crmJobQueue.organizationId, actor.organization.id))).limit(1))[0];
  if (!job || job.status !== "awaiting_approval") throw new Error("This action is not awaiting approval");
  await db.update(crmJobQueue).set({ status: "queued", approvedByUserId: userId, approvedAt: new Date(), availableAt: new Date() }).where(eq(crmJobQueue.id, id));
  if (job.runId) await db.update(crmAutomationRuns).set({ status: "queued" }).where(eq(crmAutomationRuns.id, job.runId));
  await writeAuditLog(actor, { action: "automation.job_approve", entityType: "automation_job", entityId: id, outcome: "succeeded", detail: `${job.actionType} was approved for processing.`, metadata: { runId: job.runId } });
  return { success: true };
}

export async function resolveCRMDeadLetter(userId: number, id: number, resolution: "retry" | "discard") {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const item = (await db.select().from(crmDeadLetterQueue).where(and(eq(crmDeadLetterQueue.id, id), eq(crmDeadLetterQueue.organizationId, actor.organization.id))).limit(1))[0];
  if (!item || item.status !== "open") throw new Error("This dead-letter item is not available");
  const job = (await db.select().from(crmJobQueue).where(and(eq(crmJobQueue.id, item.jobId), eq(crmJobQueue.organizationId, actor.organization.id))).limit(1))[0];
  if (!job) throw new Error("The original job was not found");
  if (resolution === "retry") await db.update(crmJobQueue).set({ status: job.requiresApproval ? "awaiting_approval" : "queued", attempts: 0, availableAt: new Date(), lastError: null, completedAt: null }).where(eq(crmJobQueue.id, job.id));
  else await db.update(crmJobQueue).set({ status: "cancelled", completedAt: new Date() }).where(eq(crmJobQueue.id, job.id));
  if (resolution === "retry" && job.actionType === "social_publish") {
    const payload = parseAutomationJSON<{ postId?: number }>(job.payload, {});
    if (payload.postId) await db.update(crmSocialPosts).set({ status: "approved", failureDetail: null }).where(and(eq(crmSocialPosts.id, payload.postId), eq(crmSocialPosts.organizationId, actor.organization.id)));
  }
  await db.update(crmDeadLetterQueue).set({ status: resolution === "retry" ? "requeued" : "discarded", resolvedByUserId: userId, resolvedAt: new Date() }).where(eq(crmDeadLetterQueue.id, id));
  await writeAuditLog(actor, { action: `automation.dead_letter_${resolution}`, entityType: "dead_letter", entityId: id, outcome: "succeeded", detail: `Dead-letter job ${job.id} was ${resolution === "retry" ? "requeued" : "discarded"}.` });
  return { success: true };
}

export async function enqueueCRMJob(input: { organizationId: number; actionType: string; payload: unknown; ruleId?: number; runId?: number; requiresApproval?: boolean; maxAttempts?: number }) {
  const db = await requireDb();
  const result = await db.insert(crmJobQueue).values({
    organizationId: input.organizationId,
    ruleId: input.ruleId ?? null,
    runId: input.runId ?? null,
    actionType: input.actionType,
    payload: JSON.stringify(input.payload),
    status: input.requiresApproval ? "awaiting_approval" : "queued",
    requiresApproval: input.requiresApproval ?? false,
    maxAttempts: input.maxAttempts ?? 3,
  });
  return { id: Number(result[0].insertId) };
}

async function moveJobToRetryOrDeadLetter(job: typeof crmJobQueue.$inferSelect, reason: string) {
  const db = await requireDb();
  const nextAttempt = job.attempts + 1;
  if (nextAttempt >= job.maxAttempts) {
    await db.update(crmJobQueue).set({ status: "dead_letter", attempts: nextAttempt, lastError: reason, completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
    await db.insert(crmDeadLetterQueue).values({ organizationId: job.organizationId, jobId: job.id, reason, payload: job.payload }).onDuplicateKeyUpdate({ set: { reason, payload: job.payload, status: "open", resolvedByUserId: null, resolvedAt: null } });
    return "dead_letter" as const;
  }
  const delayMinutes = Math.min(60, 2 ** Math.max(0, nextAttempt - 1));
  await db.update(crmJobQueue).set({ status: "retry_wait", attempts: nextAttempt, lastError: reason, availableAt: new Date(Date.now() + delayMinutes * 60_000), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
  return "retry_wait" as const;
}

/**
 * Processes only deterministic internal actions for now. External action types deliberately retry
 * rather than sending, preserving the approval-first and credential-safe delivery boundary.
 */
export async function processCRMJobQueue(limit = 12) {
  const db = await getDb();
  if (!db) return { processed: 0, completed: 0, retried: 0, deadLettered: 0 };
  const now = new Date();
  const candidates = await db.select().from(crmJobQueue).where(and(or(eq(crmJobQueue.status, "queued"), eq(crmJobQueue.status, "retry_wait")), lte(crmJobQueue.availableAt, now))).orderBy(asc(crmJobQueue.availableAt)).limit(limit);
  let completed = 0;
  let retried = 0;
  let deadLettered = 0;
  for (const job of candidates) {
    await db.update(crmJobQueue).set({ status: "processing", lockedAt: now, leaseId: crypto.randomUUID() }).where(and(eq(crmJobQueue.id, job.id), or(eq(crmJobQueue.status, "queued"), eq(crmJobQueue.status, "retry_wait"))));
    const payload = parseAutomationJSON<{ action?: AutomationAction; snapshot?: Record<string, unknown>; initiatedByUserId?: number; ruleName?: string; postId?: number }>(job.payload, {});
    if (job.actionType === "record_audit" || job.actionType === "internal_audit") {
      await db.insert(crmAuditLogs).values({ organizationId: job.organizationId, actorUserId: null, actorType: "system", entityType: "automation_job", entityId: String(job.id), action: "automation.action_complete", outcome: "succeeded", detail: `${payload.ruleName ?? "Automation rule"} completed an internal audit action.` });
      await db.update(crmJobQueue).set({ status: "completed", completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
      completed += 1;
      continue;
    }
    if (job.actionType === "create_task" && payload.snapshot?.contactId && payload.initiatedByUserId) {
      const contactId = Number(payload.snapshot.contactId);
      const contact = (await db.select().from(crmContacts).where(and(eq(crmContacts.id, contactId), eq(crmContacts.organizationId, job.organizationId))).limit(1))[0];
      if (contact) {
        const title = payload.action?.label?.trim() || "Automation follow-up task";
        const result = await db.insert(crmTasks).values({ userId: payload.initiatedByUserId, organizationId: job.organizationId, ownerUserId: payload.initiatedByUserId, contactId, title, owner: "Automation", dueLabel: "Created by automation", status: "upcoming" });
        const taskId = Number(result[0].insertId);
        await db.insert(crmActivities).values({ userId: payload.initiatedByUserId, organizationId: job.organizationId, actorUserId: payload.initiatedByUserId, contactId, taskId, eventType: "automation_task_created", title: "Automation task created", detail: title });
        await db.update(crmJobQueue).set({ status: "completed", completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
        completed += 1;
        continue;
      }
    }
    if (job.actionType === "social_publish" && payload.postId) {
      const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, payload.postId), eq(crmSocialPosts.organizationId, job.organizationId))).limit(1))[0];
      if (post) {
        const platforms = parseSocialList(post.platforms) as SocialPlatform[];
        const connectedAccounts = await db.select().from(crmSocialAccounts).where(and(eq(crmSocialAccounts.organizationId, job.organizationId), eq(crmSocialAccounts.status, "connected")));
        const accounts = connectedAccounts.filter((account) => account.connectorInstallationId !== null);
        const readiness = evaluateSocialDeliveryReadiness({ requestedPlatforms: platforms, livePublishingPlatforms: accounts.map((account) => account.platform), providerAdapterEnabled: false });
        if (!readiness.allowed && readiness.reason === "provider_adapter_unavailable") {
          const detail = "Verified account readiness was confirmed, but this deployment has no configured provider dispatch adapter. The post remains queued for a server-side dispatcher; no external post was sent.";
          await db.update(crmSocialPosts).set({ status: "queued_for_dispatch", failureDetail: null, approvalNote: post.approvalNote ?? detail }).where(eq(crmSocialPosts.id, post.id));
          await db.update(crmJobQueue).set({ status: "completed", completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
          await db.insert(crmAuditLogs).values({ organizationId: job.organizationId, actorUserId: null, actorType: "system", entityType: "social_post", entityId: String(post.id), action: "social.post_queued_for_dispatch", outcome: "queued", detail, metadata: JSON.stringify({ platforms, adapter: "not_configured" }) });
          completed += 1;
          continue;
        }
        const reason = !readiness.allowed && readiness.reason === "account_missing"
          ? `No server-authorized account connection is available for ${readiness.missingPlatforms.map((platform) => SOCIAL_PLATFORM_LABELS[platform as SocialPlatform]).join(", ")}.`
          : "The provider dispatch adapter is not yet authorized in this environment; no external post was sent.";
        const outcome = await moveJobToRetryOrDeadLetter(job, reason);
        if (outcome === "dead_letter") {
          await db.update(crmSocialPosts).set({ status: "failed", failureDetail: reason }).where(eq(crmSocialPosts.id, post.id));
          await db.insert(crmAuditLogs).values({ organizationId: job.organizationId, actorUserId: null, actorType: "system", entityType: "social_post", entityId: String(post.id), action: "social.publish_dead_lettered", outcome: "failed", detail: `Approved social post “${post.title}” was moved to the dead-letter queue. ${reason}` });
          deadLettered += 1;
        } else {
          await db.update(crmSocialPosts).set({ failureDetail: reason }).where(eq(crmSocialPosts.id, post.id));
          retried += 1;
        }
        continue;
      }
    }
    const outcome = await moveJobToRetryOrDeadLetter(job, `Action type ${job.actionType} has no enabled dispatcher yet.`);
    if (outcome === "dead_letter") deadLettered += 1;
    else retried += 1;
  }
  return { processed: candidates.length, completed, retried, deadLettered };
}

export async function processDueCRMAutomationSchedules(limit = 12) {
  const db = await getDb();
  if (!db) return { scheduled: 0 };
  const now = new Date();
  const rules = await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.status, "active"), eq(crmAutomationRules.triggerType, "schedule"), or(isNull(crmAutomationRules.nextRunAt), lte(crmAutomationRules.nextRunAt, now)))).limit(limit);
  let scheduled = 0;
  for (const rule of rules) {
    const actions = parseAutomationJSON<AutomationAction[]>(rule.actions, []);
    if (!actions.length) continue;
    const needsApproval = actions.some((action) => actionNeedsApproval(action, rule.requiresApproval));
    const runResult = await db.insert(crmAutomationRuns).values({ organizationId: rule.organizationId, ruleId: rule.id, initiatedByUserId: rule.createdByUserId, status: needsApproval ? "needs_approval" : "queued", triggerEvent: "schedule", inputSnapshot: JSON.stringify({ source: "schedule", executedAt: now.toISOString() }), startedAt: now });
    const runId = Number(runResult[0].insertId);
    for (const action of actions) await enqueueCRMJob({ organizationId: rule.organizationId, ruleId: rule.id, runId, actionType: action.type, payload: { action, snapshot: { source: "schedule" }, initiatedByUserId: rule.createdByUserId, ruleName: rule.name }, requiresApproval: actionNeedsApproval(action, rule.requiresApproval) });
    const nextRunAt = getNextAutomationSchedule(rule.scheduleCron ?? undefined, now);
    await db.update(crmAutomationRules).set({ lastRunAt: now, nextRunAt }).where(eq(crmAutomationRules.id, rule.id));
    await db.update(crmAutomationJobs).set({ lastExecutedAt: now, nextExecutionAt: nextRunAt }).where(and(eq(crmAutomationJobs.ruleId, rule.id), eq(crmAutomationJobs.enabled, true)));
    scheduled += 1;
  }
  return { scheduled };
}

/** Moves due approved content into the durable queue without calling any external provider. */
export async function processDueSocialPostSchedules(limit = 12) {
  const db = await getDb();
  if (!db) return { queued: 0 };
  const now = new Date();
  const duePosts = await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.status, "scheduled"), lte(crmSocialPosts.scheduledAt, now))).orderBy(asc(crmSocialPosts.scheduledAt)).limit(limit);
  let queued = 0;
  for (const post of duePosts) {
    await db.update(crmSocialPosts).set({ status: "approved" }).where(and(eq(crmSocialPosts.id, post.id), eq(crmSocialPosts.status, "scheduled")));
    await enqueueCRMJob({ organizationId: post.organizationId, actionType: "social_publish", payload: { postId: post.id, title: post.title, platforms: parseSocialList(post.platforms) }, maxAttempts: 3 });
    await db.insert(crmAuditLogs).values({ organizationId: post.organizationId, actorUserId: null, actorType: "system", entityType: "social_post", entityId: String(post.id), action: "social.post_due_queued", outcome: "queued", detail: `Approved social post “${post.title}” reached its scheduled time and entered the supervised delivery queue.` });
    queued += 1;
  }
  return { queued };
}

export async function getScheduledAutomationJobs(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  return db.select().from(crmAutomationJobs).where(eq(crmAutomationJobs.organizationId, actor.organization.id)).orderBy(desc(crmAutomationJobs.updatedAt));
}

export async function previewCRMContactImport(userId: number, csvText: string) {
  await requireCRMAccess(userId, "member");
  return buildContactImportPreview(csvText);
}

export async function commitCRMContactImport(userId: number, input: { fileName: string; csvText: string; ownerUserId?: number; appendTags: string[] }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const preview = buildContactImportPreview(input.csvText);
  const ownerUserId = input.ownerUserId ?? userId;
  const owner = await db.select({ id: crmOrgMembers.id }).from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, actor.organization.id), eq(crmOrgMembers.userId, ownerUserId), eq(crmOrgMembers.status, "active"))).limit(1);
  if (!owner.length) throw new Error("Choose an active workspace member as the contact owner.");

  const batchResult = await db.insert(crmImportBatches).values({
    organizationId: actor.organization.id,
    createdByUserId: userId,
    fileName: input.fileName.slice(0, 255),
    status: "importing",
    mapping: JSON.stringify(preview.mapping),
    assignment: JSON.stringify({ ownerUserId, appendTags: input.appendTags }),
    totalRows: preview.totalRows,
    rejectedRows: preview.rejectedRows + (preview.truncated ? preview.totalRows - 1000 : 0),
  });
  const batchId = Number(batchResult[0].insertId);
  const existing = await db.select({ email: crmContacts.email }).from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id));
  const knownEmails = new Set(existing.map((contact) => contact.email.toLowerCase()));
  const additionalTags = input.appendTags.map((tag) => tag.trim()).filter(Boolean).slice(0, 12);
  const accepted = [] as ReturnType<typeof buildContactImportPreview>["rows"];
  const rejected = preview.rejectedRows + (preview.truncated ? preview.totalRows - 1000 : 0);
  let duplicateRows = 0;
  for (const row of preview.rows) {
    if (row.errors.length || knownEmails.has(row.email)) {
      if (!row.errors.length) duplicateRows += 1;
      continue;
    }
    knownEmails.add(row.email);
    accepted.push(row);
  }
  try {
    for (let index = 0; index < accepted.length; index += 200) {
      const chunk = accepted.slice(index, index + 200);
      await db.insert(crmContacts).values(chunk.map((row) => ({
        userId,
        organizationId: actor.organization.id,
        ownerUserId,
        name: row.name.slice(0, 160),
        initials: contactInitials(row.name),
        role: row.role.slice(0, 160),
        company: row.company.slice(0, 160),
        email: row.email.slice(0, 320),
        phone: row.phone?.slice(0, 48) ?? null,
        tags: JSON.stringify([...new Set([...row.tags, ...additionalTags])].slice(0, 12)),
        lastActivity: `Imported from ${input.fileName.slice(0, 180)}`,
        nextAction: row.nextAction.slice(0, 1000),
        summary: row.summary.slice(0, 3000),
      })));
    }
    await db.update(crmImportBatches).set({ status: "completed", importedRows: accepted.length, rejectedRows: rejected + duplicateRows, errors: duplicateRows ? `${duplicateRows} duplicate email row(s) were skipped.` : null }).where(eq(crmImportBatches.id, batchId));
    await addActivity(actor, { eventType: "contacts_imported", title: "Contacts imported", detail: `${accepted.length} contacts were imported from ${input.fileName}; ${rejected + duplicateRows} rows were skipped.` });
    await writeAuditLog(actor, { action: "contacts.import", entityType: "import_batch", entityId: batchId, outcome: "succeeded", detail: `${accepted.length} contacts were imported from ${input.fileName}.`, metadata: { rejectedRows: rejected + duplicateRows, ownerUserId } });
    return { batchId, importedRows: accepted.length, rejectedRows: rejected + duplicateRows };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unexpected import failure";
    await db.update(crmImportBatches).set({ status: "failed", errors: detail }).where(eq(crmImportBatches.id, batchId));
    await writeAuditLog(actor, { action: "contacts.import", entityType: "import_batch", entityId: batchId, outcome: "failed", detail });
    throw error;
  }
}

function resolveAnalyticsWindow(input: { range: "7d" | "30d" | "90d" | "custom"; startAt?: Date; endAt?: Date }) {
  const endAt = input.endAt ? new Date(input.endAt) : new Date();
  const startAt = input.range === "custom" && input.startAt ? new Date(input.startAt) : new Date(endAt.getTime() - ({ "7d": 6, "30d": 29, "90d": 89, custom: 29 }[input.range] * 86_400_000));
  startAt.setHours(0, 0, 0, 0);
  endAt.setHours(23, 59, 59, 999);
  if (startAt > endAt) throw new Error("The analytics start date must be before the end date.");
  if (endAt.getTime() - startAt.getTime() > 366 * 86_400_000) throw new Error("Choose an analytics range of one year or less.");
  return { startAt, endAt };
}

export async function getCRMAnalytics(userId: number, input: { range: "7d" | "30d" | "90d" | "custom"; startAt?: Date; endAt?: Date }) {
  const actor = await ensureCRMWorkspace(userId);
  const db = await requireDb();
  const { startAt, endAt } = resolveAnalyticsWindow(input);
  const [pipelineDeals, periodDeals, activities] = await Promise.all([
    db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id)),
    db.select().from(crmDeals).where(and(eq(crmDeals.organizationId, actor.organization.id), gte(crmDeals.updatedAt, startAt), lte(crmDeals.updatedAt, endAt))),
    db.select().from(crmActivities).where(and(eq(crmActivities.organizationId, actor.organization.id), gte(crmActivities.createdAt, startAt), lte(crmActivities.createdAt, endAt))).orderBy(asc(crmActivities.createdAt)),
  ]);
  const activityTypes = activities.reduce<Record<string, number>>((counts, activity) => ({ ...counts, [activity.eventType]: (counts[activity.eventType] ?? 0) + 1 }), {});
  const pipeline = getDealStageAnalytics(pipelineDeals);
  const period = getDealStageAnalytics(periodDeals);
  return {
    range: { startAt, endAt, preset: input.range },
    pipeline,
    period,
    activityVolume: getActivityVolumeByDay(activities, startAt, endAt),
    activityTypes,
    totalActivities: activities.length,
    totalPipelineValue: pipelineDeals.filter((deal) => deal.stage !== "Lost").reduce((total, deal) => total + deal.value, 0),
  };
}

export async function searchCRMActivities(userId: number, input: { contactId?: number; query?: string; eventTypes?: string[]; limit?: number }) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const activities = await db.select().from(crmActivities).where(and(eq(crmActivities.organizationId, actor.organization.id), ...(input.contactId ? [eq(crmActivities.contactId, input.contactId)] : []))).orderBy(desc(crmActivities.createdAt)).limit(400);
  const query = input.query?.trim().toLowerCase();
  const types = new Set(input.eventTypes?.filter(Boolean) ?? []);
  const filtered = activities.filter((activity) => {
    const matchesText = !query || `${activity.title} ${activity.detail} ${activity.eventType}`.toLowerCase().includes(query);
    const matchesType = types.size === 0 || types.has(activity.eventType);
    return matchesText && matchesType;
  });
  return { activities: filtered.slice(0, Math.min(Math.max(input.limit ?? 100, 1), 200)), eventTypes: [...new Set(activities.map((activity) => activity.eventType))] };
}

const webhookConnectorKeys = new Set(["typeform", "tally", "jotform", "surveymonkey", "stripe", "stripe-api", "hubspot", "whatsapp-cloud-api", "google-calendar", "outlook-calendar", "calendly", "cal-com"]);
const oauthConnectorKeys = new Set(["gmail", "outlook-mail", "google-workspace", "google-calendar", "outlook-calendar", "slack", "hubspot", "highlevel-gohighlevel", "shopify", "stripe", "stripe-api", "whatsapp-cloud-api"]);

function getCatalogConnector(catalogKey: string) {
  const connector = VINTAGE_CONNECTOR_CATALOG.find((item) => item.id === catalogKey);
  if (!connector) throw new Error("Connector not found in the Vintage connector registry");
  return connector;
}

function suggestedConnectionMode(catalogKey: string): ConnectorConnectionMode {
  if (webhookConnectorKeys.has(catalogKey) || getSocialProviderForConnector(catalogKey)?.supportsWebhooks) return "webhook";
  if (oauthConnectorKeys.has(catalogKey)) return "provider_oauth";
  if (catalogKey.endsWith("-api") || catalogKey === "custom-api") return "server_secret";
  return "manus_api";
}

function connectionGuidance(catalogKey: string, mode: ConnectorConnectionMode) {
  if (catalogKey === "gmail") return "Complete the Google OAuth client setup on a computer, then store the authorized server-side connection. Approved email drafts remain delivery-disabled until verification succeeds.";
  if (catalogKey === "whatsapp-cloud-api") return "Connect the registered WhatsApp Business sender and keep the access token on the server. Outbound WhatsApp drafts require approval before dispatch.";
  if (mode === "webhook") return "Create a signed inbound endpoint below, then add its one-time secret in the provider configuration. Incoming payloads enter automation rules and audit logs; they do not trigger unsupervised external sends.";
  if (mode === "provider_oauth") return "This connector requires an OAuth authorization handled outside the mobile client. The CRM keeps only connection status and audit metadata.";
  if (mode === "server_secret") return "This connector requires a fixed provider credential kept in server-side project settings. The credential is never stored in the app database or mobile client.";
  return "This connector can be routed through a Manus-managed connection when an authorized integration is available. The CRM stores only its status, never connector credentials.";
}

export async function getCRMConnectorRegistry(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const installations = await db.select().from(crmConnectorInstallations).where(eq(crmConnectorInstallations.organizationId, actor.organization.id));
  const byCatalogKey = new Map(installations.map((installation) => [installation.catalogKey, installation]));
  const connectors = VINTAGE_CONNECTOR_CATALOG.map((connector) => {
    const installation = byCatalogKey.get(connector.id);
    const connectionMode = installation?.connectionMode ?? suggestedConnectionMode(connector.id);
    return {
      ...connector,
      connectionMode,
      status: installation?.status ?? "not_connected",
      isEnabled: installation?.isEnabled ?? false,
      statusDetail: installation?.statusDetail ?? connectionGuidance(connector.id, connectionMode),
      lastCheckedAt: installation?.lastCheckedAt ?? null,
    };
  });
  const categories = [...new Set(connectors.map((connector) => connector.category))].map((category) => ({
    name: category,
    total: connectors.filter((connector) => connector.category === category).length,
    connected: connectors.filter((connector) => connector.category === category && connector.status === "connected").length,
  }));
  return { connectors, categories, total: connectors.length, activeCount: installations.filter((installation) => installation.status === "connected").length };
}

type AIProposalStatus = "pending" | "approved" | "rejected" | "draft_created";
type SavedAIProposalInput = {
  prompt: string;
  transcript?: string | null;
  proposal: unknown;
};

function parseAIProposal(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

export function normalizeAIProposalAsDraft(proposal: unknown, actionPolicies?: AutomationActionPolicy[]): AutomationRuleInput {
  const root = proposal && typeof proposal === "object" ? proposal as Record<string, unknown> : {};
  const trigger = root.trigger && typeof root.trigger === "object" ? root.trigger as Record<string, unknown> : {};
  const allowedTriggers: AutomationTrigger[] = ["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"];
  const triggerType = typeof trigger.type === "string" && allowedTriggers.includes(trigger.type as AutomationTrigger) ? trigger.type as AutomationTrigger : "new_contact";
  const rawConditions = Array.isArray(root.conditions) ? root.conditions : [];
  const conditions: AutomationCondition[] = rawConditions.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const condition = item as Record<string, unknown>;
    const field = typeof condition.field === "string" ? condition.field.trim().slice(0, 80) : "";
    const operator = condition.operator;
    if (!field || !["equals", "not_equals", "contains", "exists"].includes(String(operator))) return [];
    return [{ field, operator: operator as AutomationCondition["operator"], value: typeof condition.value === "string" ? condition.value.slice(0, 240) : undefined }];
  }).slice(0, 12);
  const rawActions = Array.isArray(root.actions) ? root.actions : [];
  const allowedActions: AutomationAction["type"][] = ["record_audit", "create_task", "move_deal", "send_follow_up", "call_webhook"];
  const actions: AutomationAction[] = rawActions.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const action = item as Record<string, unknown>;
    if (typeof action.type !== "string" || !allowedActions.includes(action.type as AutomationAction["type"])) return [];
    const requestedPolicy = actionPolicies?.[index] ?? action.policy;
    const policy: AutomationActionPolicy = requestedPolicy === "automatic" || requestedPolicy === "approval" || requestedPolicy === "excluded" ? requestedPolicy : "approval";
    if (policy === "excluded") return [];
    return [{
      type: action.type as AutomationAction["type"],
      label: typeof action.label === "string" ? action.label.slice(0, 240) : undefined,
      value: typeof action.value === "string" ? action.value.slice(0, 240) : undefined,
      policy,
      requiresApproval: policy === "approval",
    }];
  }).slice(0, 12);
  if (!actions.length) throw new Error("Include at least one automation action before creating a saved draft");
  const title = typeof root.title === "string" && root.title.trim() ? root.title.trim().slice(0, 140) : "AI workflow draft";
  const summary = typeof root.summary === "string" ? root.summary.trim().slice(0, 1100) : "Draft created from an approved AI workflow proposal.";
  return { name: `AI draft · ${title}`, description: summary, status: "draft", triggerType, conditions, actions, requiresApproval: actions.some((action) => action.policy === "approval") };
}

/** Stores an AI suggestion as a review artifact. It is intentionally separate from executable jobs. */
export async function saveAIProposal(userId: number, input: SavedAIProposalInput) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const result = await db.insert(crmAIProposals).values({
    organizationId: actor.organization.id,
    createdByUserId: userId,
    prompt: input.prompt,
    transcript: input.transcript ?? null,
    proposal: JSON.stringify(input.proposal),
    status: "pending",
  });
  const id = Number(result[0].insertId);
  await writeAuditLog(actor, {
    action: "assistant.proposal_created",
    entityType: "ai_proposal",
    entityId: id,
    outcome: "queued",
    detail: "An AI workflow proposal was created for human review; no action was executed.",
  });
  return { id, status: "pending" as const, createdAt: new Date(), ...input };
}

export async function listAIProposals(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const rows = await db
    .select()
    .from(crmAIProposals)
    .where(eq(crmAIProposals.organizationId, actor.organization.id))
    .orderBy(desc(crmAIProposals.createdAt))
    .limit(80);
  return rows.map((row) => ({ ...row, proposal: parseAIProposal(row.proposal) }));
}

/** Human review only: this status change does not create jobs, send messages, or call providers. */
export async function updateAIProposalStatus(userId: number, id: number, status: Exclude<AIProposalStatus, "draft_created">, reviewNote?: string) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const proposal = (await db
    .select()
    .from(crmAIProposals)
    .where(and(eq(crmAIProposals.id, id), eq(crmAIProposals.organizationId, actor.organization.id)))
    .limit(1))[0];
  if (!proposal) throw new Error("AI proposal not found");
  if (proposal.status !== "pending") throw new Error("Only a pending AI proposal can be reviewed");
  await db.update(crmAIProposals).set({ status, reviewedByUserId: userId, reviewNote: reviewNote?.trim().slice(0, 1200) || null }).where(eq(crmAIProposals.id, id));
  await writeAuditLog(actor, {
    action: `assistant.proposal_${status}`,
    entityType: "ai_proposal",
    entityId: id,
    outcome: "succeeded",
    detail: status === "approved" ? "An AI proposal was approved for later draft conversion; no external action was executed." : "An AI proposal was rejected.",
  });
  return { id, status };
}

/** Converts an already approved AI proposal into an inactive rule draft. It never dispatches a job or calls a provider. */
export async function createAutomationDraftFromAIProposal(userId: number, id: number, actionPolicies?: AutomationActionPolicy[]) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const proposal = (await db.select().from(crmAIProposals)
    .where(and(eq(crmAIProposals.id, id), eq(crmAIProposals.organizationId, actor.organization.id))).limit(1))[0];
  if (!proposal) throw new Error("AI proposal not found");
  if (proposal.status === "draft_created" && proposal.draftRuleId) {
    return { proposalId: id, ruleId: proposal.draftRuleId, status: "draft_created" as const, created: false };
  }
  if (proposal.status !== "approved") throw new Error("Approve this proposal before creating a saved automation draft");
  const draft = normalizeAIProposalAsDraft(parseAIProposal(proposal.proposal), actionPolicies);
  const result = await db.insert(crmAutomationRules).values({
    organizationId: actor.organization.id,
    createdByUserId: userId,
    updatedByUserId: userId,
    name: draft.name,
    description: draft.description ?? null,
    status: "draft",
    triggerType: draft.triggerType,
    conditions: JSON.stringify(draft.conditions),
    actions: JSON.stringify(draft.actions),
    requiresApproval: draft.requiresApproval,
    scheduleCron: null,
    nextRunAt: null,
  });
  const ruleId = Number(result[0].insertId);
  const note = `${proposal.reviewNote ? `${proposal.reviewNote}\n` : ""}Saved automation draft #${ruleId} created for review. It remains inactive; each included action retains its selected run policy.`.slice(0, 1200);
  await db.update(crmAIProposals).set({ status: "draft_created", draftRuleId: ruleId, reviewedByUserId: userId, reviewNote: note }).where(eq(crmAIProposals.id, id));
  await writeAuditLog(actor, {
    action: "assistant.proposal_draft_created",
    entityType: "ai_proposal",
    entityId: id,
    outcome: "succeeded",
    detail: `Approved AI proposal was converted into automation draft #${ruleId}. The rule is inactive and each included action retains its selected run policy.`,
    metadata: { ruleId, triggerType: draft.triggerType, actionCount: draft.actions.length },
  });
  return { proposalId: id, ruleId, status: "draft_created" as const, created: true };
}

export async function beginCRMConnectorSetup(userId: number, catalogKey: string) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const connector = getCatalogConnector(catalogKey);
  const connectionMode = suggestedConnectionMode(catalogKey);
  const statusDetail = connectionGuidance(catalogKey, connectionMode);
  await db.insert(crmConnectorInstallations).values({
    organizationId: actor.organization.id,
    catalogKey: connector.id,
    connectorName: connector.name,
    category: connector.category,
    connectionMode,
    status: "configuration_needed",
    isEnabled: false,
    configuredByUserId: userId,
    statusDetail,
  }).onDuplicateKeyUpdate({ set: { connectionMode, status: "configuration_needed", isEnabled: false, configuredByUserId: userId, statusDetail } });
  await writeAuditLog(actor, { action: "connector.setup_requested", entityType: "connector", entityId: connector.id, outcome: "allowed", detail: `Connection setup was requested for ${connector.name}.`, metadata: { connectionMode } });
  return { catalogKey: connector.id, connectorName: connector.name, connectionMode, status: "configuration_needed" as const, statusDetail };
}

const connectorOAuthEnvironment = () => ({
  googleClientId: ENV.googleOAuthClientId,
  googleClientSecret: [REDACTED_CREDENTIAL]
  hubSpotClientId: ENV.hubSpotClientId,
  hubSpotClientSecret: [REDACTED_CREDENTIAL]
  redirectBaseUrl: ENV.connectorOAuthRedirectBaseUrl,
});

function encryptConnectorCredential(payload: unknown) {
  if (!ENV.cookieSecret) throw new Error("The server encryption key is not configured.");
  const key = createHash("sha256").update(`vintage-connector-vault:${ENV.cookieSecret}`).digest();
  const initializationVector = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, initializationVector);
  const encryptedPayload = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]).toString("base64");
  return { encryptedPayload, initializationVector: initializationVector.toString("base64"), authenticationTag: cipher.getAuthTag().toString("base64") };
}

export async function beginCRMConnectorOAuth(userId: number, input: { catalogKey: string; returnUrl: string }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const connector = getCatalogConnector(input.catalogKey);
  const environment = connectorOAuthEnvironment();
  const provider = getDirectOAuthProvider(connector.id, environment);
  const redirectUri = getConnectorOAuthRedirectUri(connector.id, environment);
  if (!provider) return { supported: false, configured: false, connectorName: connector.name, statusDetail: `${connector.name} does not use the direct OAuth handoff yet. Use its provider setup path instead.` };
  if (!providerIsConfigured(provider, redirectUri)) return { supported: true, configured: false, connectorName: connector.name, statusDetail: `${connector.name} can connect directly once its server-side OAuth client ID, secret, and public HTTPS callback URL have been configured.` };
  if (!isSafeConnectorReturnUrl(input.returnUrl)) throw new Error("The app return address is not valid for connector authorization.");
  await beginCRMConnectorSetup(userId, connector.id);
  const state = createOAuthState();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await db.insert(crmConnectorOAuthStates).values({ stateHash: hashOAuthState(state), organizationId: actor.organization.id, initiatedByUserId: userId, catalogKey: connector.id, returnUrl: input.returnUrl, expiresAt });
  await writeAuditLog(actor, { action: "connector.oauth_started", entityType: "connector", entityId: connector.id, outcome: "allowed", detail: `Started secure ${connector.name} authorization.`, metadata: { expiresAt: expiresAt.toISOString() } });
  return { supported: true, configured: true, connectorName: connector.name, authorizationUrl: buildProviderAuthorizationUrl(provider, redirectUri, state), redirectUri, expiresAt };
}

export async function consumeCRMConnectorOAuthState(catalogKey: string, state: string) {
  const db = await requireDb();
  const record = (await db.select().from(crmConnectorOAuthStates).where(eq(crmConnectorOAuthStates.stateHash, hashOAuthState(state))).limit(1))[0];
  if (!record || record.catalogKey !== catalogKey || record.consumedAt || record.expiresAt.getTime() < Date.now()) throw new Error("This authorization link is invalid or has expired. Start the connection again from the app.");
  await db.update(crmConnectorOAuthStates).set({ consumedAt: new Date() }).where(eq(crmConnectorOAuthStates.id, record.id));
  return record;
}

export async function completeCRMConnectorOAuth(input: { stateRecord: Awaited<ReturnType<typeof consumeCRMConnectorOAuthState>>; providerKey: DirectOAuthProviderKey; token: { access_token: string; refresh_token?: string; expires_in?: number; scope?: string; token_type?: string } }) {
  const db = await requireDb();
  const state = input.stateRecord;
  const installation = (await db.select().from(crmConnectorInstallations).where(and(eq(crmConnectorInstallations.organizationId, state.organizationId), eq(crmConnectorInstallations.catalogKey, state.catalogKey))).limit(1))[0];
  if (!installation) throw new Error("The connector setup record was not found.");
  const encrypted = encryptConnectorCredential({ accessToken: input.token.access_token, refreshToken: input.token.refresh_token ?? null, tokenType: input.token.token_type ?? "Bearer" });
  const expiresAt = input.token.expires_in ? new Date(Date.now() + input.token.expires_in * 1000) : null;
  await db.insert(crmConnectorCredentialVault).values({ organizationId: state.organizationId, connectorInstallationId: installation.id, providerKey: input.providerKey, ...encrypted, scopes: input.token.scope ?? null, expiresAt }).onDuplicateKeyUpdate({ set: { providerKey: input.providerKey, ...encrypted, scopes: input.token.scope ?? null, expiresAt } });
  await db.update(crmConnectorInstallations).set({ status: "connected", isEnabled: true, configuredByUserId: state.initiatedByUserId, lastCheckedAt: new Date(), statusDetail: "Authorized securely. This connector is available for approved workflows; provider-specific delivery controls still apply." }).where(eq(crmConnectorInstallations.id, installation.id));
  const organization = (await db.select().from(crmOrganizations).where(eq(crmOrganizations.id, state.organizationId)).limit(1))[0];
  const membership = (await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, state.organizationId), eq(crmOrgMembers.userId, state.initiatedByUserId))).limit(1))[0];
  if (organization && membership) await writeAuditLog({ userId: state.initiatedByUserId, organization, membership }, { action: "connector.oauth_connected", entityType: "connector", entityId: state.catalogKey, outcome: "succeeded", detail: `${state.catalogKey} was authorized through its official provider page.`, metadata: { providerKey: input.providerKey, expiresAt: expiresAt?.toISOString() ?? null } });
  return { connector: state.catalogKey, returnUrl: state.returnUrl };
}

export async function pauseCRMConnector(userId: number, catalogKey: string) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const result = await db.update(crmConnectorInstallations).set({ status: "paused", isEnabled: false, configuredByUserId: userId }).where(and(eq(crmConnectorInstallations.organizationId, actor.organization.id), eq(crmConnectorInstallations.catalogKey, catalogKey)));
  if (!result[0].affectedRows) throw new Error("Connector setup was not found");
  await writeAuditLog(actor, { action: "connector.paused", entityType: "connector", entityId: catalogKey, outcome: "succeeded", detail: `Connector ${catalogKey} was paused.` });
  return { success: true };
}

export async function listCRMWebhookEndpoints(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const endpoints = await db.select({ id: crmWebhookEndpoints.id, providerKey: crmWebhookEndpoints.providerKey, endpointKey: crmWebhookEndpoints.endpointKey, status: crmWebhookEndpoints.status, allowedEventTypes: crmWebhookEndpoints.allowedEventTypes, receivedCount: crmWebhookEndpoints.receivedCount, lastReceivedAt: crmWebhookEndpoints.lastReceivedAt, createdAt: crmWebhookEndpoints.createdAt })
    .from(crmWebhookEndpoints).where(eq(crmWebhookEndpoints.organizationId, actor.organization.id)).orderBy(desc(crmWebhookEndpoints.createdAt));
  return endpoints.map((endpoint) => ({ ...endpoint, allowedEventTypes: JSON.parse(endpoint.allowedEventTypes) as string[], path: `/api/crm/webhooks/${endpoint.endpointKey}` }));
}

export async function createCRMWebhookEndpoint(userId: number, input: { providerKey: string; allowedEventTypes: string[] }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const connector = getCatalogConnector(input.providerKey);
  if (!webhookConnectorKeys.has(connector.id) && !getSocialProviderForConnector(connector.id)?.supportsWebhooks) throw new Error("This connector is not configured for an inbound webhook endpoint");
  await beginCRMConnectorSetup(userId, connector.id);
  const installation = await db.select({ id: crmConnectorInstallations.id }).from(crmConnectorInstallations).where(and(eq(crmConnectorInstallations.organizationId, actor.organization.id), eq(crmConnectorInstallations.catalogKey, connector.id))).limit(1);
  const endpointKey = randomBytes(24).toString("hex");
  const secret = randomBytes(32).toString("base64url");
  await db.insert(crmWebhookEndpoints).values({ organizationId: actor.organization.id, connectorInstallationId: installation[0]?.id ?? null, providerKey: connector.id, endpointKey, secretHash: createHash("sha256").update(secret).digest("hex"), allowedEventTypes: JSON.stringify([...new Set(input.allowedEventTypes.map((eventType) => eventType.trim()).filter(Boolean))].slice(0, 24)), createdByUserId: userId });
  await writeAuditLog(actor, { action: "webhook.endpoint_created", entityType: "webhook_endpoint", entityId: endpointKey, outcome: "succeeded", detail: `An inbound ${connector.name} endpoint was created.`, metadata: { allowedEventTypes: input.allowedEventTypes } });
  return { providerKey: connector.id, endpointKey, path: `/api/crm/webhooks/${endpointKey}`, secret, headerName: "x-vintage-webhook-secret", warning: "Copy this secret now. It is shown once and is stored only as a one-way hash." };
}

export async function getCRMWebhookEndpointContext(endpointKey: string) {
  const db = await requireDb();
  const endpoint = (await db.select({ organizationId: crmWebhookEndpoints.organizationId, providerKey: crmWebhookEndpoints.providerKey, status: crmWebhookEndpoints.status, allowedEventTypes: crmWebhookEndpoints.allowedEventTypes }).from(crmWebhookEndpoints).where(eq(crmWebhookEndpoints.endpointKey, endpointKey)).limit(1))[0];
  if (!endpoint || endpoint.status !== "active") throw new Error("Webhook endpoint is unavailable");
  return { organizationId: endpoint.organizationId, providerKey: endpoint.providerKey, allowedEventTypes: JSON.parse(endpoint.allowedEventTypes) as string[] };
}

async function receiveAuthenticatedCRMWebhook(input: { endpointKey: string; secret?: string; eventType?: string; payload: unknown; authentication?: "endpoint_secret" | "provider_signature" }) {
  const db = await requireDb();
  const endpoint = await db.select().from(crmWebhookEndpoints).where(eq(crmWebhookEndpoints.endpointKey, input.endpointKey)).limit(1);
  if (!endpoint[0] || endpoint[0].status !== "active") throw new Error("Webhook endpoint is unavailable");
  if (input.secret !== undefined) {
    const receivedHash = createHash("sha256").update(input.secret).digest("hex");
    if (!timingSafeEqual(Buffer.from(receivedHash), Buffer.from(endpoint[0].secretHash))) throw new Error("Webhook authentication failed");
  }
  const eventType = input.eventType?.trim().slice(0, 120) || "event";
  const allowedEventTypes = JSON.parse(endpoint[0].allowedEventTypes) as string[];
  if (allowedEventTypes.length && !allowedEventTypes.includes(eventType)) throw new Error("Webhook event type is not allowed");
  const organization = (await db.select().from(crmOrganizations).where(eq(crmOrganizations.id, endpoint[0].organizationId)).limit(1))[0];
  const membership = (await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, endpoint[0].organizationId), eq(crmOrgMembers.userId, endpoint[0].createdByUserId))).limit(1))[0];
  if (!organization || !membership) throw new Error("Webhook organization is not available");
  const actor: CRMActor = { userId: endpoint[0].createdByUserId, organization, membership };
  const payloadText = JSON.stringify(input.payload ?? {});
  const safePayload = payloadText.length > 50_000 ? { truncated: true, preview: payloadText.slice(0, 50_000) } : input.payload;
  await db.update(crmWebhookEndpoints).set({ receivedCount: endpoint[0].receivedCount + 1, lastReceivedAt: new Date() }).where(eq(crmWebhookEndpoints.id, endpoint[0].id));
  await writeAuditLog(actor, { action: "webhook.received", entityType: "webhook_endpoint", entityId: endpoint[0].endpointKey, outcome: "queued", detail: `Accepted ${endpoint[0].providerKey} event ${eventType}.`, metadata: { eventType, authentication: input.authentication ?? "endpoint_secret" }, actorType: "webhook", actorUserId: null });
  const snapshot = { provider: endpoint[0].providerKey, eventType, payload: safePayload, receivedAt: new Date().toISOString() };
  const webhookRuns = await dispatchAutomationRules(actor, "webhook", snapshot);
  const formRuns = ["typeform", "tally", "jotform", "surveymonkey"].includes(endpoint[0].providerKey) ? await dispatchAutomationRules(actor, "form_submission", snapshot) : [];
  return { accepted: true, runsQueued: webhookRuns.length + formRuns.length, organizationId: endpoint[0].organizationId, providerKey: endpoint[0].providerKey };
}

/** Existing generic integrations use a one-time endpoint secret. */
export async function receiveCRMWebhook(input: { endpointKey: string; secret: string; eventType?: string; payload: unknown }) {
  return receiveAuthenticatedCRMWebhook({ ...input, authentication: "endpoint_secret" });
}

/** Only the HTTP callback route may call this after a provider-specific signature verification. */
export async function receiveVerifiedSocialProviderWebhook(input: { endpointKey: string; eventType?: string; payload: unknown }) {
  return receiveAuthenticatedCRMWebhook({ ...input, authentication: "provider_signature" });
}

/** Non-social providers are logged and queued only after their raw-body signature has been verified by the HTTP route. */
export async function receiveVerifiedCRMProviderWebhook(input: { endpointKey: string; eventType?: string; payload: unknown }) {
  return receiveAuthenticatedCRMWebhook({ ...input, authentication: "provider_signature" });
}

function parseSocialList(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function serializeSocialPost<T extends { platforms: string; mediaUrls: string }>(post: T) {
  return { ...post, platforms: parseSocialList(post.platforms), mediaUrls: parseSocialList(post.mediaUrls) };
}

function socialWindowStart(range: "7d" | "30d" | "90d", now = new Date()) {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  return start;
}

export async function getSocialWorkspace(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [accounts, campaigns, posts, approvals, engagements, metrics, assets, templates, briefs, reminders, reportingSyncs] = await Promise.all([
    db.select().from(crmSocialAccounts).where(eq(crmSocialAccounts.organizationId, actor.organization.id)).orderBy(desc(crmSocialAccounts.updatedAt)),
    db.select().from(crmSocialCampaigns).where(eq(crmSocialCampaigns.organizationId, actor.organization.id)).orderBy(desc(crmSocialCampaigns.updatedAt)),
    db.select().from(crmSocialPosts).where(eq(crmSocialPosts.organizationId, actor.organization.id)).orderBy(desc(crmSocialPosts.scheduledAt), desc(crmSocialPosts.updatedAt)).limit(150),
    db.select().from(crmSocialPostApprovals).where(eq(crmSocialPostApprovals.organizationId, actor.organization.id)).orderBy(desc(crmSocialPostApprovals.createdAt)).limit(150),
    db.select().from(crmSocialEngagements).where(eq(crmSocialEngagements.organizationId, actor.organization.id)).orderBy(desc(crmSocialEngagements.receivedAt)).limit(150),
    db.select().from(crmSocialMetrics).where(eq(crmSocialMetrics.organizationId, actor.organization.id)).orderBy(desc(crmSocialMetrics.periodStart)).limit(500),
    db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.organizationId, actor.organization.id), eq(crmSocialMediaAssets.status, "active"))).orderBy(desc(crmSocialMediaAssets.updatedAt)).limit(100),
    db.select().from(crmSocialContentTemplates).where(and(eq(crmSocialContentTemplates.organizationId, actor.organization.id), eq(crmSocialContentTemplates.status, "active"))).orderBy(desc(crmSocialContentTemplates.updatedAt)).limit(100),
    db.select().from(crmSocialCampaignBriefs).where(eq(crmSocialCampaignBriefs.organizationId, actor.organization.id)).orderBy(desc(crmSocialCampaignBriefs.updatedAt)).limit(100),
    db.select().from(crmSocialApprovalReminders).where(and(eq(crmSocialApprovalReminders.organizationId, actor.organization.id), or(eq(crmSocialApprovalReminders.status, "pending"), eq(crmSocialApprovalReminders.status, "due")))).orderBy(asc(crmSocialApprovalReminders.dueAt)).limit(100),
    db.select().from(crmSocialReportingSyncs).where(eq(crmSocialReportingSyncs.organizationId, actor.organization.id)).orderBy(desc(crmSocialReportingSyncs.updatedAt)).limit(100),
  ]);
  const openEngagements = engagements.filter((item) => item.status === "new" || item.status === "open");
  const awaitingApproval = posts.filter((post) => post.status === "pending_approval");
  return {
    organization: actor.organization,
    membership: actor.membership,
    platformCatalog: SOCIAL_PLATFORM_VALUES.map((platform) => ({ platform, label: SOCIAL_PLATFORM_LABELS[platform] })),
    accounts,
    campaigns,
    posts: posts.map(serializeSocialPost),
    approvals,
    engagements,
    metrics,
    assets,
    templates: templates.map((template) => ({ ...template, suggestedPlatforms: parseSocialList(template.suggestedPlatforms) })),
    briefs: briefs.map((brief) => ({ ...brief, keywords: parseSocialList(brief.keywords) })),
    approvalReminders: reminders,
    reportingSyncs,
    summary: {
      scheduledPosts: posts.filter((post) => post.status === "scheduled").length,
      awaitingApproval: awaitingApproval.length,
      openEngagements: openEngagements.length,
      connectedAccounts: accounts.filter((account) => account.status === "connected").length,
      dueApprovalReminders: reminders.filter((reminder) => reminder.status === "due").length,
    },
  };
}

function socialAssetKindForMime(mimeType: string): SocialAssetKind {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  return "document";
}

export async function createSocialMediaAsset(userId: number, input: { fileName: string; mimeType: string; base64: string; altText?: string; width?: number; height?: number; durationSeconds?: number }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const mimeType = input.mimeType.toLowerCase().trim();
  if (!isSupportedSocialAssetMimeType(mimeType)) throw new Error("Choose a JPEG, PNG, WebP, GIF, MP4, MOV, WebM, or PDF social asset.");
  const bytes = decodeSocialAssetBase64(input.base64);
  const fileName = normalizeSocialAssetFileName(input.fileName);
  const uploaded = await storagePut(`crm/social/${actor.organization.id}/assets/${fileName}`, bytes, mimeType);
  const created = await db.insert(crmSocialMediaAssets).values({
    organizationId: actor.organization.id,
    uploadedByUserId: userId,
    storageKey: uploaded.key,
    storageUrl: uploaded.url,
    fileName,
    mimeType,
    kind: socialAssetKindForMime(mimeType),
    bytes: bytes.length,
    width: input.width ?? null,
    height: input.height ?? null,
    durationSeconds: input.durationSeconds ?? null,
    altText: input.altText?.trim().slice(0, 500) || null,
  });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.asset_uploaded", entityType: "social_asset", entityId: id, outcome: "succeeded", detail: `Uploaded social media asset “${fileName}”.`, metadata: { mimeType, bytes: bytes.length } });
  return (await db.select().from(crmSocialMediaAssets).where(eq(crmSocialMediaAssets.id, id)).limit(1))[0];
}

export async function archiveSocialMediaAsset(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const asset = (await db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.id, id), eq(crmSocialMediaAssets.organizationId, actor.organization.id))).limit(1))[0];
  if (!asset || asset.status !== "active") throw new Error("Social media asset not found");
  await db.update(crmSocialMediaAssets).set({ status: "archived" }).where(eq(crmSocialMediaAssets.id, id));
  await writeAuditLog(actor, { action: "social.asset_archived", entityType: "social_asset", entityId: id, outcome: "succeeded", detail: `Archived social media asset “${asset.fileName}”.` });
  return { success: true };
}

export async function createSocialContentTemplate(userId: number, input: { name: string; category?: string; body: string; suggestedFormat: SocialPostFormat; suggestedPlatforms: SocialPlatform[] }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const platforms = [...new Set(input.suggestedPlatforms)].filter((platform): platform is SocialPlatform => SOCIAL_PLATFORM_VALUES.includes(platform));
  if (!platforms.length) throw new Error("Choose one or more target platforms for the template.");
  const created = await db.insert(crmSocialContentTemplates).values({ organizationId: actor.organization.id, createdByUserId: userId, name: input.name.trim(), category: input.category?.trim().slice(0, 96) || "General", body: input.body.trim(), suggestedFormat: input.suggestedFormat, suggestedPlatforms: JSON.stringify(platforms) });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.template_created", entityType: "social_template", entityId: id, outcome: "succeeded", detail: `Created social content template “${input.name.trim()}”.` });
  return (await db.select().from(crmSocialContentTemplates).where(eq(crmSocialContentTemplates.id, id)).limit(1))[0];
}

export async function archiveSocialContentTemplate(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const template = (await db.select().from(crmSocialContentTemplates).where(and(eq(crmSocialContentTemplates.id, id), eq(crmSocialContentTemplates.organizationId, actor.organization.id))).limit(1))[0];
  if (!template || template.status !== "active") throw new Error("Social template not found");
  await db.update(crmSocialContentTemplates).set({ status: "archived" }).where(eq(crmSocialContentTemplates.id, id));
  await writeAuditLog(actor, { action: "social.template_archived", entityType: "social_template", entityId: id, outcome: "succeeded", detail: `Archived social content template “${template.name}”.` });
  return { success: true };
}

export async function saveSocialCampaignBrief(userId: number, input: { campaignId: number; targetAudience?: string; keyMessage?: string; callToAction?: string; voiceAndTone?: string; keywords?: string[]; approvalDeadlineAt?: Date | null }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const campaign = (await db.select().from(crmSocialCampaigns).where(and(eq(crmSocialCampaigns.id, input.campaignId), eq(crmSocialCampaigns.organizationId, actor.organization.id))).limit(1))[0];
  if (!campaign) throw new Error("Social campaign not found");
  const values = {
    organizationId: actor.organization.id,
    campaignId: input.campaignId,
    createdByUserId: userId,
    targetAudience: input.targetAudience?.trim() || null,
    keyMessage: input.keyMessage?.trim() || null,
    callToAction: input.callToAction?.trim() || null,
    voiceAndTone: input.voiceAndTone?.trim() || null,
    keywords: JSON.stringify((input.keywords ?? []).map((keyword) => keyword.trim()).filter(Boolean).slice(0, 30)),
    approvalDeadlineAt: input.approvalDeadlineAt ?? null,
  };
  await db.insert(crmSocialCampaignBriefs).values(values).onDuplicateKeyUpdate({ set: { ...values, campaignId: input.campaignId, createdByUserId: userId } });
  await writeAuditLog(actor, { action: "social.campaign_brief_saved", entityType: "social_campaign", entityId: input.campaignId, outcome: "succeeded", detail: `Saved the content brief for “${campaign.name}”.` });
  return (await db.select().from(crmSocialCampaignBriefs).where(eq(crmSocialCampaignBriefs.campaignId, input.campaignId)).limit(1))[0];
}

export async function createSocialApprovalReminder(userId: number, input: { postId: number; dueAt: Date; note?: string }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, input.postId), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post || post.status !== "pending_approval") throw new Error("Approval reminders can only be created for posts awaiting approval.");
  if (input.dueAt <= new Date()) throw new Error("Choose a future reminder time.");
  const created = await db.insert(crmSocialApprovalReminders).values({ organizationId: actor.organization.id, postId: input.postId, createdByUserId: userId, dueAt: input.dueAt, note: input.note?.trim().slice(0, 500) || null });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.approval_reminder_created", entityType: "social_post", entityId: input.postId, outcome: "queued", detail: `Set an in-product approval reminder for “${post.title}”.`, metadata: { dueAt: input.dueAt.toISOString() } });
  return (await db.select().from(crmSocialApprovalReminders).where(eq(crmSocialApprovalReminders.id, id)).limit(1))[0];
}

export async function acknowledgeSocialApprovalReminder(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const reminder = (await db.select().from(crmSocialApprovalReminders).where(and(eq(crmSocialApprovalReminders.id, id), eq(crmSocialApprovalReminders.organizationId, actor.organization.id))).limit(1))[0];
  if (!reminder || !["pending", "due"].includes(reminder.status)) throw new Error("Approval reminder not found");
  await db.update(crmSocialApprovalReminders).set({ status: "acknowledged", acknowledgedByUserId: userId, acknowledgedAt: new Date() }).where(eq(crmSocialApprovalReminders.id, id));
  await writeAuditLog(actor, { action: "social.approval_reminder_acknowledged", entityType: "social_reminder", entityId: id, outcome: "succeeded", detail: "Acknowledged a social approval reminder." });
  return { success: true };
}

export async function processDueSocialApprovalReminders(limit = 24) {
  const db = await getDb();
  if (!db) return { due: 0 };
  const now = new Date();
  const reminders = await db.select().from(crmSocialApprovalReminders).where(and(eq(crmSocialApprovalReminders.status, "pending"), lte(crmSocialApprovalReminders.dueAt, now))).orderBy(asc(crmSocialApprovalReminders.dueAt)).limit(limit);
  for (const reminder of reminders) {
    await db.update(crmSocialApprovalReminders).set({ status: "due" }).where(and(eq(crmSocialApprovalReminders.id, reminder.id), eq(crmSocialApprovalReminders.status, "pending")));
    await db.insert(crmAuditLogs).values({ organizationId: reminder.organizationId, actorUserId: null, actorType: "system", entityType: "social_reminder", entityId: String(reminder.id), action: "social.approval_reminder_due", outcome: "succeeded", detail: "A social approval reminder is now due in the workspace." });
  }
  return { due: reminders.length };
}

export async function createSocialCampaign(userId: number, input: {
  name: string;
  objective: SocialCampaignObjective;
  status?: SocialCampaignStatus;
  color?: string;
  startAt?: Date | null;
  endAt?: Date | null;
  notes?: string | null;
}) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const created = await db.insert(crmSocialCampaigns).values({
    organizationId: actor.organization.id,
    name: input.name.trim(),
    objective: input.objective,
    status: input.status ?? "draft",
    ownerUserId: userId,
    color: input.color?.trim() || "#13B8A6",
    startAt: input.startAt ?? null,
    endAt: input.endAt ?? null,
    notes: input.notes?.trim() || null,
  });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.campaign_created", entityType: "social_campaign", entityId: id, outcome: "succeeded", detail: `Created social campaign “${input.name.trim()}”.`, metadata: { objective: input.objective } });
  return (await db.select().from(crmSocialCampaigns).where(eq(crmSocialCampaigns.id, id)).limit(1))[0];
}

export async function updateSocialCampaign(userId: number, id: number, input: Partial<{
  name: string;
  objective: SocialCampaignObjective;
  status: SocialCampaignStatus;
  color: string;
  startAt: Date | null;
  endAt: Date | null;
  notes: string | null;
}>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const campaign = (await db.select().from(crmSocialCampaigns).where(and(eq(crmSocialCampaigns.id, id), eq(crmSocialCampaigns.organizationId, actor.organization.id))).limit(1))[0];
  if (!campaign) throw new Error("Social campaign not found");
  const changes: Record<string, unknown> = {};
  if (input.name !== undefined) changes.name = input.name.trim();
  if (input.objective !== undefined) changes.objective = input.objective;
  if (input.status !== undefined) changes.status = input.status;
  if (input.color !== undefined) changes.color = input.color.trim() || "#13B8A6";
  if (input.startAt !== undefined) changes.startAt = input.startAt;
  if (input.endAt !== undefined) changes.endAt = input.endAt;
  if (input.notes !== undefined) changes.notes = input.notes?.trim() || null;
  if (!Object.keys(changes).length) return campaign;
  await db.update(crmSocialCampaigns).set(changes).where(eq(crmSocialCampaigns.id, id));
  await writeAuditLog(actor, { action: "social.campaign_updated", entityType: "social_campaign", entityId: id, outcome: "succeeded", detail: `Updated social campaign “${campaign.name}”.`, metadata: Object.keys(changes) });
  return (await db.select().from(crmSocialCampaigns).where(eq(crmSocialCampaigns.id, id)).limit(1))[0];
}

export async function createSocialPost(userId: number, input: {
  campaignId?: number | null;
  socialAccountId?: number | null;
  title: string;
  body: string;
  platforms: SocialPlatform[];
  format: SocialPostFormat;
  assetIds?: number[];
  mediaUrls?: string[];
  scheduledAt?: Date | null;
  submitForApproval?: boolean;
}) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const platforms = [...new Set(input.platforms)].filter((platform): platform is SocialPlatform => SOCIAL_PLATFORM_VALUES.includes(platform));
  if (!platforms.length) throw new Error("Select at least one social platform");
  if (input.campaignId) {
    const campaign = (await db.select({ id: crmSocialCampaigns.id }).from(crmSocialCampaigns).where(and(eq(crmSocialCampaigns.id, input.campaignId), eq(crmSocialCampaigns.organizationId, actor.organization.id))).limit(1))[0];
    if (!campaign) throw new Error("Social campaign not found");
  }
  if (input.socialAccountId) {
    const account = (await db.select({ id: crmSocialAccounts.id }).from(crmSocialAccounts).where(and(eq(crmSocialAccounts.id, input.socialAccountId), eq(crmSocialAccounts.organizationId, actor.organization.id))).limit(1))[0];
    if (!account) throw new Error("Social account not found");
  }
  const assetIds = [...new Set(input.assetIds ?? [])].slice(0, 12);
  let assetUrls: string[] = [];
  if (assetIds.length) {
    const availableAssets = await db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.organizationId, actor.organization.id), eq(crmSocialMediaAssets.status, "active")));
    const byId = new Map(availableAssets.map((asset) => [asset.id, asset]));
    const selectedAssets = assetIds.map((assetId) => byId.get(assetId));
    if (selectedAssets.some((asset) => !asset)) throw new Error("One or more selected social media assets are unavailable.");
    assetUrls = selectedAssets.map((asset) => asset!.storageUrl);
  }
  const requiresApproval = true;
  const status = input.submitForApproval ? "pending_approval" : "draft";
  const created = await db.insert(crmSocialPosts).values({
    organizationId: actor.organization.id,
    campaignId: input.campaignId ?? null,
    socialAccountId: input.socialAccountId ?? null,
    createdByUserId: userId,
    title: input.title.trim(),
    body: input.body.trim(),
    platforms: JSON.stringify(platforms),
    format: input.format,
    mediaUrls: JSON.stringify([...assetUrls, ...(input.mediaUrls ?? []).map((url) => url.trim()).filter(Boolean)].slice(0, 12)),
    status,
    requiresApproval,
    scheduledAt: input.scheduledAt ?? null,
  });
  const id = Number(created[0].insertId);
  if (assetIds.length) await db.insert(crmSocialPostAssets).values(assetIds.map((assetId, position) => ({ organizationId: actor.organization.id, postId: id, assetId, position })));
  if (status === "pending_approval") {
    await db.insert(crmSocialPostApprovals).values({ organizationId: actor.organization.id, postId: id, requestedByUserId: userId, status: "pending" });
  }
  await writeAuditLog(actor, { action: status === "pending_approval" ? "social.post_submitted" : "social.post_drafted", entityType: "social_post", entityId: id, outcome: status === "pending_approval" ? "queued" : "succeeded", detail: `${status === "pending_approval" ? "Submitted" : "Created"} “${input.title.trim()}” for ${platforms.map((platform) => SOCIAL_PLATFORM_LABELS[platform]).join(", ")}.`, metadata: { platforms, scheduledAt: input.scheduledAt?.toISOString() ?? null } });
  return serializeSocialPost((await db.select().from(crmSocialPosts).where(eq(crmSocialPosts.id, id)).limit(1))[0]);
}

export async function updateSocialPost(userId: number, id: number, input: Partial<{
  campaignId: number | null;
  socialAccountId: number | null;
  title: string;
  body: string;
  platforms: SocialPlatform[];
  format: SocialPostFormat;
  assetIds: number[];
  mediaUrls: string[];
  scheduledAt: Date | null;
}>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, id), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post) throw new Error("Social post not found");
  if (!["draft", "rejected"].includes(post.status)) throw new Error("Only drafts or rejected posts can be edited");
  const changes: Record<string, unknown> = {};
  if (input.campaignId !== undefined) changes.campaignId = input.campaignId;
  if (input.socialAccountId !== undefined) changes.socialAccountId = input.socialAccountId;
  if (input.title !== undefined) changes.title = input.title.trim();
  if (input.body !== undefined) changes.body = input.body.trim();
  if (input.platforms !== undefined) {
    const platforms = [...new Set(input.platforms)].filter((platform): platform is SocialPlatform => SOCIAL_PLATFORM_VALUES.includes(platform));
    if (!platforms.length) throw new Error("Select at least one social platform");
    changes.platforms = JSON.stringify(platforms);
  }
  if (input.format !== undefined) changes.format = input.format;
  if (input.assetIds !== undefined) {
    const assetIds = [...new Set(input.assetIds)].slice(0, 12);
    const availableAssets = await db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.organizationId, actor.organization.id), eq(crmSocialMediaAssets.status, "active")));
    const byId = new Map(availableAssets.map((asset) => [asset.id, asset]));
    const selectedAssets = assetIds.map((assetId) => byId.get(assetId));
    if (selectedAssets.some((asset) => !asset)) throw new Error("One or more selected social media assets are unavailable.");
    changes.mediaUrls = JSON.stringify(selectedAssets.map((asset) => asset!.storageUrl));
    await db.delete(crmSocialPostAssets).where(and(eq(crmSocialPostAssets.organizationId, actor.organization.id), eq(crmSocialPostAssets.postId, id)));
    if (assetIds.length) await db.insert(crmSocialPostAssets).values(assetIds.map((assetId, position) => ({ organizationId: actor.organization.id, postId: id, assetId, position })));
  }
  if (input.mediaUrls !== undefined) changes.mediaUrls = JSON.stringify(input.mediaUrls.map((url) => url.trim()).filter(Boolean).slice(0, 12));
  if (input.scheduledAt !== undefined) changes.scheduledAt = input.scheduledAt;
  if (!Object.keys(changes).length) return serializeSocialPost(post);
  await db.update(crmSocialPosts).set(changes).where(eq(crmSocialPosts.id, id));
  await writeAuditLog(actor, { action: "social.post_updated", entityType: "social_post", entityId: id, outcome: "succeeded", detail: `Updated social post “${post.title}”.`, metadata: Object.keys(changes) });
  return serializeSocialPost((await db.select().from(crmSocialPosts).where(eq(crmSocialPosts.id, id)).limit(1))[0]);
}

export async function requestSocialPostApproval(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, id), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post) throw new Error("Social post not found");
  if (!["draft", "rejected"].includes(post.status)) throw new Error("This post is already in the approval or publishing workflow");
  await db.update(crmSocialPosts).set({ status: "pending_approval", approvedByUserId: null, approvedAt: null, approvalNote: null, failureDetail: null }).where(eq(crmSocialPosts.id, id));
  await db.insert(crmSocialPostApprovals).values({ organizationId: actor.organization.id, postId: id, requestedByUserId: userId, status: "pending" });
  await writeAuditLog(actor, { action: "social.post_approval_requested", entityType: "social_post", entityId: id, outcome: "queued", detail: `Requested approval for social post “${post.title}”.` });
  return { success: true, status: "pending_approval" as const };
}

export async function decideSocialPostApproval(userId: number, id: number, decision: "approved" | "rejected", note?: string) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, id), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post || post.status !== "pending_approval") throw new Error("A pending social post approval was not found");
  const approval = (await db.select().from(crmSocialPostApprovals).where(and(eq(crmSocialPostApprovals.postId, id), eq(crmSocialPostApprovals.organizationId, actor.organization.id), eq(crmSocialPostApprovals.status, "pending"))).orderBy(desc(crmSocialPostApprovals.createdAt)).limit(1))[0];
  const nextStatus = decision === "approved" ? (post.scheduledAt && post.scheduledAt > new Date() ? "scheduled" : "approved") : "rejected";
  await db.update(crmSocialPosts).set({ status: nextStatus, approvedByUserId: decision === "approved" ? userId : null, approvedAt: decision === "approved" ? new Date() : null, approvalNote: note?.trim() || null }).where(eq(crmSocialPosts.id, id));
  if (approval) await db.update(crmSocialPostApprovals).set({ status: decision, decidedByUserId: userId, decidedAt: new Date(), note: note?.trim() || null }).where(eq(crmSocialPostApprovals.id, approval.id));
  if (nextStatus === "approved") await enqueueCRMJob({ organizationId: actor.organization.id, actionType: "social_publish", payload: { postId: id, title: post.title, platforms: parseSocialList(post.platforms) }, maxAttempts: 3 });
  await writeAuditLog(actor, { action: `social.post_${decision}`, entityType: "social_post", entityId: id, outcome: "succeeded", detail: `${decision === "approved" ? "Approved" : "Rejected"} social post “${post.title}”.`, metadata: { nextStatus, note: note?.trim() || null } });
  return { success: true, status: nextStatus };
}

export async function updateSocialEngagement(userId: number, id: number, input: { status: SocialEngagementStatus; assignedToUserId?: number | null }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const engagement = (await db.select().from(crmSocialEngagements).where(and(eq(crmSocialEngagements.id, id), eq(crmSocialEngagements.organizationId, actor.organization.id))).limit(1))[0];
  if (!engagement) throw new Error("Social engagement not found");
  await db.update(crmSocialEngagements).set({ status: input.status, assignedToUserId: input.assignedToUserId === undefined ? engagement.assignedToUserId : input.assignedToUserId, respondedAt: input.status === "responded" ? new Date() : engagement.respondedAt }).where(eq(crmSocialEngagements.id, id));
  await writeAuditLog(actor, { action: "social.engagement_updated", entityType: "social_engagement", entityId: id, outcome: "succeeded", detail: `Updated a ${engagement.type} from ${engagement.authorName} to ${input.status}.`, metadata: input });
  return { success: true };
}

export async function createSocialAccountSetup(userId: number, input: { platform: SocialPlatform; displayName: string; handle?: string; connectorInstallationId?: number | null }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const created = await db.insert(crmSocialAccounts).values({
    organizationId: actor.organization.id,
    connectorInstallationId: input.connectorInstallationId ?? null,
    platform: input.platform,
    displayName: input.displayName.trim(),
    handle: input.handle?.trim() || null,
    status: "configuration_needed",
    publishingEnabled: false,
    statusDetail: `Connect ${SOCIAL_PLATFORM_LABELS[input.platform]} through the server-side connector workflow before publishing is enabled.`,
    createdByUserId: userId,
  });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.account_setup_requested", entityType: "social_account", entityId: id, outcome: "allowed", detail: `Requested secure setup for ${SOCIAL_PLATFORM_LABELS[input.platform]} account “${input.displayName.trim()}”.` });
  return (await db.select().from(crmSocialAccounts).where(eq(crmSocialAccounts.id, id)).limit(1))[0];
}

function socialProviderPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {} as Record<string, unknown>;
  return payload as Record<string, unknown>;
}

function socialPayloadString(payload: Record<string, unknown>, key: string, maxLength: number) {
  const value = payload[key];
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function socialPayloadNumber(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function socialPayloadMetric(payload: Record<string, unknown>, ...keys: string[]) {
  return keys.reduce((value, key) => Math.max(value, socialPayloadNumber(payload, key)), 0);
}

function hasSocialMetricPayload(payload: Record<string, unknown>) {
  return ["impressions", "reach", "engagements", "likes", "clicks", "shares", "comments", "saves", "followersDelta", "videoViews"].some((key) => socialPayloadNumber(payload, key) > 0);
}

function socialPayloadDate(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  if (typeof value !== "string" && typeof value !== "number") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function requestSocialProviderActivation(userId: number, input: { socialAccountId: number }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const account = (await db.select().from(crmSocialAccounts).where(and(eq(crmSocialAccounts.id, input.socialAccountId), eq(crmSocialAccounts.organizationId, actor.organization.id))).limit(1))[0];
  if (!account) throw new Error("Social account not found");
  const profile = getSocialProviderProfile(account.platform);
  if (!profile) throw new Error("This social provider is not supported by the current account registry");
  const connectorCondition = or(...profile.connectorKeys.map((connectorKey) => eq(crmConnectorInstallations.catalogKey, connectorKey)));
  const installations = await db.select().from(crmConnectorInstallations).where(and(eq(crmConnectorInstallations.organizationId, actor.organization.id), connectorCondition));
  const connectedInstallation = installations.find((installation) => installation.status === "connected" && installation.isEnabled);
  const statusDetail = connectedInstallation
    ? `${profile.label} authorization is available. Publishing remains disabled until a provider-specific server adapter and callback verification are enabled.`
    : profile.activationNote;
  const status = connectedInstallation ? "connected" as const : "configuration_needed" as const;
  await db.update(crmSocialAccounts).set({
    connectorInstallationId: connectedInstallation?.id ?? account.connectorInstallationId,
    status,
    publishingEnabled: false,
    statusDetail,
    metadata: JSON.stringify({ provider: profile.key, supportsPublishing: profile.supportsPublishing, supportsWebhooks: profile.supportsWebhooks, supportsReporting: profile.supportsReporting, activationRequestedAt: new Date().toISOString() }),
  }).where(eq(crmSocialAccounts.id, account.id));
  await db.insert(crmSocialReportingSyncs).values({
    organizationId: actor.organization.id,
    socialAccountId: account.id,
    provider: account.platform,
    status: connectedInstallation && profile.supportsReporting ? "ready" : "not_configured",
    nextSyncAt: connectedInstallation && profile.supportsReporting ? new Date() : null,
    sourceDetail: connectedInstallation ? "Provider authorization detected; reporting sync awaits a verified server-side adapter." : "No provider authorization is connected for this account.",
  }).onDuplicateKeyUpdate({ set: {
    status: connectedInstallation && profile.supportsReporting ? "ready" : "not_configured",
    nextSyncAt: connectedInstallation && profile.supportsReporting ? new Date() : null,
    lastError: null,
    sourceDetail: connectedInstallation ? "Provider authorization detected; reporting sync awaits a verified server-side adapter." : "No provider authorization is connected for this account.",
  } });
  await writeAuditLog(actor, { action: "social.account_activation_requested", entityType: "social_account", entityId: account.id, outcome: connectedInstallation ? "allowed" : "queued", detail: statusDetail, metadata: { provider: profile.key, connectorKeys: profile.connectorKeys } });
  return { success: true, status, publishingEnabled: false, statusDetail, provider: profile.key };
}

export async function ingestSocialProviderEvent(input: { organizationId: number; provider: SocialPlatform; socialAccountId?: number | null; eventType: string; externalEventId?: string; payload: unknown; source: "webhook" | "provider_sync" }) {
  const db = await requireDb();
  const profile = getSocialProviderProfile(input.provider);
  if (!profile) throw new Error("Unsupported social provider");
  if (input.source === "webhook" && !profile.supportsWebhooks) throw new Error(`${profile.label} does not have a verified inbound webhook profile in this workspace.`);
  const payload = socialProviderPayload(input.payload);
  const externalEventId = input.externalEventId?.trim().slice(0, 255) || socialPayloadString(payload, "id", 255) || null;
  if (externalEventId) {
    const duplicate = (await db.select({ id: crmSocialProviderEvents.id }).from(crmSocialProviderEvents).where(and(eq(crmSocialProviderEvents.organizationId, input.organizationId), eq(crmSocialProviderEvents.provider, input.provider), eq(crmSocialProviderEvents.externalEventId, externalEventId))).limit(1))[0];
    if (duplicate) return { duplicate: true, eventId: duplicate.id, mappingStatus: "ignored" as const };
  }
  let socialAccountId = input.socialAccountId ?? null;
  if (socialAccountId) {
    const account = (await db.select({ id: crmSocialAccounts.id }).from(crmSocialAccounts).where(and(eq(crmSocialAccounts.id, socialAccountId), eq(crmSocialAccounts.organizationId, input.organizationId), eq(crmSocialAccounts.platform, input.provider))).limit(1))[0];
    if (!account) throw new Error("The social account is not available for this provider event.");
  }
  const payloadHash = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  const sanitizedPayload = JSON.stringify({ id: externalEventId, authorName: socialPayloadString(payload, "authorName", 160), authorHandle: socialPayloadString(payload, "authorHandle", 160), content: socialPayloadString(payload, "content", 2000), occurredAt: socialPayloadString(payload, "occurredAt", 64) });
  const created = await db.insert(crmSocialProviderEvents).values({
    organizationId: input.organizationId,
    socialAccountId,
    provider: input.provider,
    eventType: input.eventType.trim().slice(0, 160),
    externalEventId,
    payloadHash,
    sanitizedPayload,
    occurredAt: socialPayloadDate(payload, "occurredAt"),
  });
  const eventId = Number(created[0].insertId);
  const eventType = input.eventType.toLowerCase();
  const engagementType = ["comment", "message", "mention", "reply", "review"].find((type) => eventType.includes(type)) as SocialEngagementType | undefined;
  if (engagementType) {
    await db.insert(crmSocialEngagements).values({
      organizationId: input.organizationId,
      socialAccountId,
      type: engagementType,
      authorName: socialPayloadString(payload, "authorName", 160) || "Unknown author",
      authorHandle: socialPayloadString(payload, "authorHandle", 160) || null,
      content: socialPayloadString(payload, "content", 10_000) || "Provider event received without message content.",
      priority: eventType.includes("urgent") ? "urgent" : "normal",
      externalEngagementRef: externalEventId,
      receivedAt: socialPayloadDate(payload, "occurredAt") ?? new Date(),
    });
  }
  const hasMetrics = eventType.includes("metric") || eventType.includes("insight") || eventType.includes("report") || hasSocialMetricPayload(payload);
  if (hasMetrics) {
    const periodStart = socialPayloadDate(payload, "periodStart") ?? new Date();
    const periodEnd = socialPayloadDate(payload, "periodEnd") ?? periodStart;
    await db.insert(crmSocialMetrics).values({
      organizationId: input.organizationId, socialAccountId, platform: input.provider, periodStart, periodEnd,
      impressions: socialPayloadMetric(payload, "impressions"), reach: socialPayloadMetric(payload, "reach"), engagements: socialPayloadMetric(payload, "engagements", "likes"), clicks: socialPayloadMetric(payload, "clicks"), shares: socialPayloadMetric(payload, "shares"), comments: socialPayloadMetric(payload, "comments"), saves: socialPayloadMetric(payload, "saves"), followersDelta: socialPayloadMetric(payload, "followersDelta", "followerDelta", "followers_change"), videoViews: socialPayloadMetric(payload, "videoViews", "views"), source: input.source === "webhook" ? "webhook" : "provider_sync",
    });
    if (socialAccountId) await db.update(crmSocialReportingSyncs).set({ status: "fresh", lastSyncedAt: new Date(), latestMetricAt: periodEnd, nextSyncAt: new Date(Date.now() + 6 * 60 * 60 * 1000), lastError: null, sourceDetail: `${profile.label} metrics were received through ${input.source === "webhook" ? "a verified callback" : "the provider synchronization adapter"}.` }).where(and(eq(crmSocialReportingSyncs.socialAccountId, socialAccountId), eq(crmSocialReportingSyncs.provider, input.provider)));
  }
  await db.update(crmSocialProviderEvents).set({ mappingStatus: engagementType || hasMetrics ? "mapped" : "ignored", detail: engagementType ? `Mapped ${engagementType} to the social inbox.` : hasMetrics ? "Mapped provider performance metrics to social reporting." : "Recorded provider event without a configured inbox mapping.", processedAt: new Date() }).where(eq(crmSocialProviderEvents.id, eventId));
  await db.insert(crmAuditLogs).values({ organizationId: input.organizationId, actorUserId: null, actorType: "system", entityType: "social_provider_event", entityId: String(eventId), action: "social.provider_event_mapped", outcome: "succeeded", detail: `Processed ${profile.label} provider event “${input.eventType}”.`, metadata: JSON.stringify({ provider: input.provider, source: input.source, externalEventId }) });
  return { duplicate: false, eventId, mappingStatus: engagementType || hasMetrics ? "mapped" as const : "ignored" as const };
}

export async function processSocialReportingFreshness(limit = 24) {
  const db = await getDb();
  if (!db) return { stale: 0 };
  const now = new Date();
  const due = await db.select().from(crmSocialReportingSyncs).where(and(or(eq(crmSocialReportingSyncs.status, "fresh"), eq(crmSocialReportingSyncs.status, "ready")), lte(crmSocialReportingSyncs.nextSyncAt, now))).limit(limit);
  for (const sync of due) {
    await db.update(crmSocialReportingSyncs).set({ status: "stale", lastError: "A verified provider reporting adapter has not refreshed this account yet.", sourceDetail: "Reporting data is awaiting a verified provider synchronization.", nextSyncAt: new Date(now.getTime() + 60 * 60 * 1000) }).where(eq(crmSocialReportingSyncs.id, sync.id));
  }
  return { stale: due.length };
}

export async function getSocialAnalytics(userId: number, input: { range: "7d" | "30d" | "90d" }) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const start = socialWindowStart(input.range);
  const [metrics, posts, engagements, reportingSyncs, accounts] = await Promise.all([
    db.select().from(crmSocialMetrics).where(and(eq(crmSocialMetrics.organizationId, actor.organization.id), gte(crmSocialMetrics.periodStart, start))).orderBy(asc(crmSocialMetrics.periodStart)),
    db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.organizationId, actor.organization.id), gte(crmSocialPosts.createdAt, start))).orderBy(desc(crmSocialPosts.createdAt)),
    db.select().from(crmSocialEngagements).where(and(eq(crmSocialEngagements.organizationId, actor.organization.id), gte(crmSocialEngagements.receivedAt, start))).orderBy(desc(crmSocialEngagements.receivedAt)),
    db.select().from(crmSocialReportingSyncs).where(eq(crmSocialReportingSyncs.organizationId, actor.organization.id)),
    db.select({ id: crmSocialAccounts.id, displayName: crmSocialAccounts.displayName }).from(crmSocialAccounts).where(eq(crmSocialAccounts.organizationId, actor.organization.id)),
  ]);
  const totals = metrics.reduce((summary, metric) => ({
    impressions: summary.impressions + metric.impressions,
    reach: summary.reach + metric.reach,
    engagements: summary.engagements + metric.engagements,
    clicks: summary.clicks + metric.clicks,
    followersDelta: summary.followersDelta + metric.followersDelta,
  }), { impressions: 0, reach: 0, engagements: 0, clicks: 0, followersDelta: 0 });
  const engagementRate = totals.impressions > 0 ? Number(((totals.engagements / totals.impressions) * 100).toFixed(2)) : 0;
  const byPlatform = SOCIAL_PLATFORM_VALUES.map((platform) => {
    const items = metrics.filter((metric) => metric.platform === platform);
    return { platform, label: SOCIAL_PLATFORM_LABELS[platform], impressions: items.reduce((sum, metric) => sum + metric.impressions, 0), engagements: items.reduce((sum, metric) => sum + metric.engagements, 0), clicks: items.reduce((sum, metric) => sum + metric.clicks, 0) };
  });
  const reporting = reportingSyncs.map((sync) => ({ socialAccountId: sync.socialAccountId, platform: sync.provider, accountName: accounts.find((account) => account.id === sync.socialAccountId)?.displayName ?? SOCIAL_PLATFORM_LABELS[sync.provider], status: sync.status, lastSyncedAt: sync.lastSyncedAt, latestMetricAt: sync.latestMetricAt, nextSyncAt: sync.nextSyncAt, sourceDetail: sync.sourceDetail }));
  return { range: input.range, startAt: start, totals: { ...totals, engagementRate, publishedPosts: posts.filter((post) => post.status === "published").length, incomingEngagements: engagements.length }, byPlatform, reporting, metrics };
}
```


==================================================
FILE: /server/routers.ts
FILENAME: routers.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
import { COOKIE_NAME } from "../shared/const.js";
import { z } from "zod";
import * as db from "./db";
import { createAssistantProposal } from "./ai-automation";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { crmProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { transcribeAudio } from "./_core/voiceTranscription";
import { storageGetSignedUrl, storagePut } from "./storage";

const dealStageSchema = z.enum(["New Lead", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"]);
const contactInputSchema = z.object({
  name: z.string().min(1).max(160),
  role: z.string().min(1).max(160),
  company: z.string().min(1).max(160),
  email: z.string().email().max(320),
  phone: z.string().max(80).optional().nullable(),
  tags: z.array(z.string().min(1).max(40)).max(12),
  nextAction: z.string().min(1).max(1000),
  summary: z.string().min(1).max(3000),
});
const automationConditionSchema = z.object({ field: z.string().min(1).max(80), operator: z.enum(["equals", "not_equals", "contains", "exists"]), value: z.string().max(240).optional() });
const automationActionSchema = z.object({ type: z.enum(["record_audit", "create_task", "move_deal", "send_follow_up", "call_webhook"]), label: z.string().max(240).optional(), value: z.string().max(240).optional(), policy: z.enum(["automatic", "approval", "excluded"]).optional(), requiresApproval: z.boolean().optional() });
const automationRuleInputSchema = z.object({ name: z.string().min(2).max(160), description: z.string().max(1200).optional(), status: z.enum(["draft", "active", "paused"]).optional(), triggerType: z.enum(["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"]), conditions: z.array(automationConditionSchema).max(12), actions: z.array(automationActionSchema).min(1).max(12), requiresApproval: z.boolean(), scheduleCron: z.string().max(120).optional() });
const socialPlatformSchema = z.enum(["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]);
const socialFormatSchema = z.enum(["text", "image", "carousel", "video", "story", "reel", "short"]);
const socialCampaignObjectiveSchema = z.enum(["awareness", "engagement", "traffic", "leads", "sales", "retention"]);
const socialCampaignStatusSchema = z.enum(["draft", "active", "paused", "completed", "archived"]);
const socialEngagementStatusSchema = z.enum(["new", "open", "responded", "resolved", "archived"]);

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  assistant: router({
    propose: crmProcedure.input(z.object({
      prompt: z.string().trim().min(4).max(6000),
      includeContentDraft: z.boolean().default(true),
      context: z.string().trim().max(3000).optional(),
      transcript: z.string().trim().max(6000).optional(),
    })).mutation(async ({ ctx, input }) => {
      const registry = await db.getCRMConnectorRegistry(ctx.user.id);
      const promptTerms = input.prompt.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 2);
      const priorityKeys = new Set(["gmail", "whatsapp-business", "whatsapp-cloud-api", "google-calendar", "calendly", "stripe", "stripe-api", "typeform", "tally", "hubspot", "salesforce", "airtable", "shopify", "google-analytics"]);
      const connectors = registry.connectors
        .filter((connector) => connector.status === "connected" || priorityKeys.has(connector.id) || promptTerms.some((term) => `${connector.id} ${connector.name} ${connector.description}`.toLowerCase().includes(term)))
        .slice(0, 36)
        .map((connector) => ({ key: connector.id, label: connector.name, status: connector.status, connectionMode: connector.connectionMode, isReady: connector.status === "connected" && connector.isEnabled, guidance: connector.statusDetail }));
      const proposal = await createAssistantProposal({
        prompt: input.prompt,
        includeContentDraft: input.includeContentDraft,
        context: input.context,
        connectors,
      });
      const saved = await db.saveAIProposal(ctx.user.id, {
        prompt: input.prompt,
        transcript: input.transcript,
        proposal,
      });
      return { ...saved, proposal };
    }),
    listProposals: crmProcedure.query(({ ctx }) => db.listAIProposals(ctx.user.id)),
    reviewProposal: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      status: z.enum(["approved", "rejected"]),
      reviewNote: z.string().trim().max(1200).optional(),
    })).mutation(({ ctx, input }) => db.updateAIProposalStatus(ctx.user.id, input.id, input.status, input.reviewNote)),
    createAutomationDraft: crmProcedure.input(z.object({ id: z.number().int().positive(), actionPolicies: z.array(z.enum(["automatic", "approval", "excluded"])).max(12).optional() }))
      .mutation(({ ctx, input }) => db.createAutomationDraftFromAIProposal(ctx.user.id, input.id, input.actionPolicies)),
    transcribeVoice: crmProcedure.input(z.object({
      audioBase64: z.string().min(16).max(24_000_000),
      mimeType: z.enum(["audio/webm", "audio/mp4", "audio/m4a", "audio/wav", "audio/mpeg"]),
      language: z.string().trim().min(2).max(10).optional(),
    })).mutation(async ({ ctx, input }) => {
      const normalizedBase64 = input.audioBase64.replace(/^data:[^;]+;base64,/, "");
      const bytes = Buffer.from(normalizedBase64, "base64");
      if (!bytes.length) throw new Error("The voice recording could not be read.");
      if (bytes.length > 16 * 1024 * 1024) throw new Error("Voice recordings must be 16 MB or smaller.");
      const extension = input.mimeType === "audio/wav" ? "wav" : input.mimeType === "audio/webm" ? "webm" : input.mimeType === "audio/mpeg" ? "mp3" : "m4a";
      const stored = await storagePut(`assistant-voice/${ctx.user.id}/recording.${extension}`, bytes, input.mimeType);
      const audioUrl = await storageGetSignedUrl(stored.key);
      const transcription = await transcribeAudio({ audioUrl, language: input.language, prompt: "Transcribe this automation request exactly and clearly." });
      if ("error" in transcription) throw new Error(transcription.error);
      return { text: transcription.text, language: transcription.language, duration: transcription.duration };
    }),
  }),
  connectors: router({
    getReadiness: crmProcedure.query(async ({ ctx }) => {
      const registry = await db.getCRMConnectorRegistry(ctx.user.id);
      const priorityKeys = new Set(["gmail", "whatsapp-cloud-api", "google-calendar", "stripe", "typeform", "tally", "hubspot"]);
      const priority = registry.connectors
        .filter((connector) => priorityKeys.has(connector.id))
        .map((connector) => ({
          key: connector.id,
          label: connector.name,
          status: connector.status,
          connectionMode: connector.connectionMode,
          isReady: connector.status === "connected" && connector.isEnabled,
          guidance: connector.statusDetail,
          lastCheckedAt: connector.lastCheckedAt,
        }));
      return { total: registry.total, activeCount: registry.activeCount, priority };
    }),
  }),
  intelligence: router({
    getOverview: crmProcedure.input(z.object({ range: z.enum(["7d", "30d", "90d"]).default("30d") })).query(async ({ ctx, input }) => {
      const [workspace, crm, social, connectors, webhooks, automation] = await Promise.all([
        db.getCRMWorkspace(ctx.user.id),
        db.getCRMAnalytics(ctx.user.id, { range: input.range }),
        db.getSocialAnalytics(ctx.user.id, { range: input.range }),
        db.getCRMConnectorRegistry(ctx.user.id),
        db.listCRMWebhookEndpoints(ctx.user.id),
        db.getCRMAutomationWorkspace(ctx.user.id),
      ]);
      const connectedSources = connectors.connectors.filter((connector) => connector.status === "connected" && connector.isEnabled);
      const lastWebhookAt = webhooks.reduce<Date | null>((latest, endpoint) => {
        if (!endpoint.lastReceivedAt) return latest;
        return !latest || endpoint.lastReceivedAt > latest ? endpoint.lastReceivedAt : latest;
      }, null);
      const periodStageCount = (stage: "New Lead" | "Contacted" | "Qualified" | "Proposal Sent") => crm.period.stageCounts.find((item) => item.stage === stage)?.count ?? 0;
      const activeDeals = workspace.deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost");
      const wonDeals = workspace.deals.filter((deal) => deal.stage === "Won");
      const trackedClients = new Set(workspace.contacts.map((contact) => contact.company.trim()).filter(Boolean));
      const activeClientCompanies = new Set(activeDeals.map((deal) => deal.company.trim()).filter(Boolean));
      const openAlerts = [
        ...webhooks.filter((endpoint) => endpoint.status !== "active").map((endpoint) => ({ level: "attention" as const, title: `${endpoint.providerKey} webhook needs attention`, detail: "Incoming data remains inactive until the endpoint is reactivated." })),
        ...connectedSources.filter((connector) => !connector.lastCheckedAt).map((connector) => ({ level: "info" as const, title: `${connector.name} has not reported a recent check`, detail: "Review provider authorization and run its setup check before relying on live data." })),
        ...(automation.deadLetters.filter((entry) => entry.status === "open").length ? [{ level: "attention" as const, title: "Automation dead letters need review", detail: "Resolve or retry failed jobs before relying on their downstream reporting." }] : []),
        ...(social.reporting.filter((sync) => sync.status !== "fresh").map((sync) => ({ level: "info" as const, title: `${sync.accountName} reporting is ${sync.status}`, detail: sync.sourceDetail ?? "This social source is not currently reporting fresh provider metrics." }))),
      ].slice(0, 12);
      return {
        range: input.range,
        sources: {
          totalConnectors: connectors.total,
          connectedConnectors: connectedSources.length,
          activeWebhookEndpoints: webhooks.filter((endpoint) => endpoint.status === "active").length,
          lastWebhookAt,
          socialReporting: social.reporting,
        },
        crm: {
          totalPipelineValue: crm.totalPipelineValue,
          totalActivities: crm.totalActivities,
          pipeline: crm.pipeline,
        },
        social: social.totals,
        clientResults: {
          trackedClients: trackedClients.size,
          activeClientCompanies: activeClientCompanies.size,
          activeDeals: activeDeals.length,
          wonDeals: wonDeals.length,
          activePipelineValue: crm.totalPipelineValue,
        },
        leads: {
          newLeads: periodStageCount("New Lead"),
          contacted: periodStageCount("Contacted"),
          qualified: periodStageCount("Qualified"),
          proposalsSent: periodStageCount("Proposal Sent"),
        },
        sales: {
          wonInRange: crm.period.won,
          lostInRange: crm.period.lost,
          closedInRange: crm.period.closed,
          winRate: crm.period.winRate,
          pipelineValue: crm.totalPipelineValue,
        },
        campaigns: {
          impressions: social.totals.impressions,
          reach: social.totals.reach,
          engagements: social.totals.engagements,
          clicks: social.totals.clicks,
          engagementRate: social.totals.engagementRate,
          publishedPosts: social.totals.publishedPosts,
          byPlatform: social.byPlatform,
        },
        agencyReport: {
          generatedAt: new Date(),
          range: input.range,
          trackedSources: connectedSources.length + webhooks.filter((endpoint) => endpoint.status === "active").length,
          trackedClients: trackedClients.size,
          summary: `${crm.period.won} won deal${crm.period.won === 1 ? "" : "s"}, ${social.totals.publishedPosts} published post${social.totals.publishedPosts === 1 ? "" : "s"}, and ${social.totals.clicks} tracked campaign click${social.totals.clicks === 1 ? "" : "s"} in the selected range.`,
        },
        automation: {
          activeRules: automation.rules.filter((rule) => rule.status === "active").length,
          pendingApprovalRuns: automation.runs.filter((run) => run.status === "needs_approval").length,
          queuedJobs: automation.jobs.filter((job) => job.status === "processing" || job.status === "retry_wait" || job.status === "awaiting_approval").length,
          deadLetters: automation.deadLetters.filter((entry) => entry.status === "open").length,
        },
        alerts: openAlerts,
      };
    }),
  }),
  scouting: router({
    getOverview: crmProcedure.query(async ({ ctx }) => {
      const [workspace, connectors, signals, automation] = await Promise.all([
        db.getCRMWorkspace(ctx.user.id),
        db.getCRMConnectorRegistry(ctx.user.id),
        db.getCRMActionSignals(ctx.user.id),
        db.getCRMAutomationWorkspace(ctx.user.id),
      ]);
      const byKey = new Map(connectors.connectors.map((connector) => [connector.id, connector]));
      const priorities = [
        { key: "typeform", category: "Forms", title: "Capture and route new leads", detail: "Connect a form source to create contacts and trigger a follow-up workflow." },
        { key: "google-calendar", category: "Calendar", title: "Turn qualified leads into bookings", detail: "Connect calendars before creating booking or reminder workflows." },
        { key: "stripe", category: "Payments", title: "Track paid client outcomes", detail: "Connect payment events before using revenue or payment-status automations." },
        { key: "hubspot", category: "CRM", title: "Keep client CRM records aligned", detail: "Connect HubSpot only after field ownership and conflict rules are agreed." },
        { key: "gmail", category: "Reporting", title: "Deliver client-ready reports", detail: "Authorize a delivery mailbox before scheduling email report delivery." },
      ] as const;
      const priorityPlans = priorities.map((priority) => {
        const connector = byKey.get(priority.key);
        const ready = connector?.status === "connected" && connector.isEnabled;
        return {
          ...priority,
          connectorName: connector?.name ?? priority.key,
          status: connector?.status ?? "not_configured",
          ready,
          recommendation: ready
            ? "Connection is ready for a supervised workflow draft."
            : signals.atRisk.length
              ? "Prioritize this connection to address current CRM follow-up risk."
              : "Set up only when it supports an active client goal.",
          activationBoundary: "No data movement or external action starts until a provider is authorized and a user activates the workflow.",
        };
      });
      return {
        clientContext: {
          trackedClients: new Set(workspace.contacts.map((contact) => contact.company.trim()).filter(Boolean)).size,
          contacts: workspace.contacts.length,
          activeDeals: workspace.deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost").length,
          atRiskContacts: signals.atRisk.length,
        },
        recommendations: priorityPlans,
        opportunitySignals: signals.nextBestActions.slice(0, 5).map((signal) => ({
          title: signal.contactName,
          detail: signal.nextAction ?? signal.reasons[0] ?? "Review this contact's next step.",
          score: signal.score,
          atRisk: signal.atRisk,
        })),
        boundaries: {
          activeAutomationRules: automation.rules.filter((rule) => rule.status === "active").length,
          note: "Scouting recommends and prepares a plan; it does not purchase apps, share data, or activate external actions automatically.",
        },
      };
    }),
  }),
  scaling: router({
    getOverview: crmProcedure.query(async ({ ctx }) => {
      const [workspace, automation, signals, organization] = await Promise.all([
        db.getCRMWorkspace(ctx.user.id),
        db.getCRMAutomationWorkspace(ctx.user.id),
        db.getCRMActionSignals(ctx.user.id),
        db.getCRMOrganization(ctx.user.id),
      ]);
      const clientNames = Array.from(new Set(workspace.contacts.map((contact) => contact.company.trim()).filter(Boolean)));
      const overdueTasks = workspace.tasks.filter((task) => task.status === "overdue");
      const activeDeals = workspace.deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost");
      const readiness = [
        { key: "client-template", title: "Standardize a client operating template", status: clientNames.length ? "ready_to_design" : "needs_client_data", detail: clientNames.length ? "Use existing contact, deal, task, and automation patterns as the first reusable client template." : "Add client records before creating repeatable delivery templates." },
        { key: "workload", title: "Protect team capacity", status: overdueTasks.length ? "attention" : "on_track", detail: overdueTasks.length ? `${overdueTasks.length} overdue task${overdueTasks.length === 1 ? "" : "s"} should be resolved before adding more delivery volume.` : "No overdue workspace tasks are currently blocking scale-readiness." },
        { key: "client-health", title: "Review client health before expanding", status: signals.atRisk.length ? "attention" : "on_track", detail: signals.atRisk.length ? `${signals.atRisk.length} contact${signals.atRisk.length === 1 ? "" : "s"} show at-risk signals and should be reviewed.` : "Current CRM signals do not show an at-risk contact requiring escalation." },
        { key: "automation-template", title: "Reuse proven automation drafts", status: automation.rules.length ? "ready_to_design" : "needs_draft", detail: automation.rules.length ? `${automation.rules.length} saved rule${automation.rules.length === 1 ? "" : "s"} can be reviewed as reusable agency playbook candidates.` : "Create a supervised workflow draft before standardizing it for other clients." },
      ];
      return {
        overview: {
          trackedClients: clientNames.length,
          activeDeals: activeDeals.length,
          activePipelineValue: activeDeals.reduce((total, deal) => total + deal.value, 0),
          teamMembers: organization.members.length,
          overdueTasks: overdueTasks.length,
        },
        readiness,
        playbook: [
          "Choose one proven client workflow and save it as an agency delivery template.",
          "Review client health and overdue work before onboarding additional volume.",
          "Use Scouting recommendations to connect only the tools needed for the next client goal.",
        ],
      };
    }),
  }),
  crm: router({
    workspace: crmProcedure.query(({ ctx }) => db.getCRMWorkspace(ctx.user.id)),
    createContact: crmProcedure.input(contactInputSchema).mutation(({ ctx, input }) => db.createCRMContact(ctx.user.id, input)),
    updateContact: crmProcedure.input(contactInputSchema.partial().extend({ id: z.number().int().positive() })).mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return db.updateCRMContact(ctx.user.id, id, data);
    }),
    createDeal: crmProcedure.input(z.object({
      contactId: z.number().int().positive().optional(),
      name: z.string().min(1).max(180),
      company: z.string().min(1).max(160),
      value: z.number().int().min(0),
      owner: z.string().min(1).max(120),
      stage: dealStageSchema,
      nextAction: z.string().min(1).max(1000),
    })).mutation(({ ctx, input }) => db.createCRMDeal(ctx.user.id, input)),
    updateDeal: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      name: z.string().min(1).max(180).optional(),
      company: z.string().min(1).max(160).optional(),
      value: z.number().int().min(0).optional(),
      owner: z.string().min(1).max(120).optional(),
      stage: dealStageSchema.optional(),
      nextAction: z.string().min(1).max(1000).optional(),
    })).mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return db.updateCRMDeal(ctx.user.id, id, data);
    }),
    completeTask: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.completeCRMTask(ctx.user.id, input.id)),
    createFollowUp: crmProcedure.input(z.object({
      contactId: z.number().int().positive(),
      dealId: z.number().int().positive().optional(),
      channel: z.enum(["gmail", "whatsapp"]),
      recipient: z.string().min(1).max(320),
      subject: z.string().max(255).optional(),
      message: z.string().min(1).max(5000),
    })).mutation(({ ctx, input }) => db.createCRMFollowUp(ctx.user.id, input)),
    setFollowUpStatus: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      status: z.enum(["approved", "rejected"]),
      message: z.string().min(1).max(5000).optional(),
    })).mutation(({ ctx, input }) => db.setCRMFollowUpStatus(ctx.user.id, input.id, input.status, input.message)),
    organization: crmProcedure.query(({ ctx }) => db.getCRMOrganization(ctx.user.id)),
    inviteMember: crmProcedure.input(z.object({
      email: z.string().email().max(320),
      role: z.enum(["admin", "member", "viewer"]),
    })).mutation(({ ctx, input }) => db.inviteCRMMember(ctx.user.id, input)),
    updateMemberRole: crmProcedure.input(z.object({
      memberId: z.number().int().positive(),
      role: z.enum(["admin", "member", "viewer"]),
    })).mutation(({ ctx, input }) => db.updateCRMMemberRole(ctx.user.id, input.memberId, input.role)),
    acceptInvitation: crmProcedure.input(z.object({
      token: [REDACTED_CREDENTIAL]
    })).mutation(({ ctx, input }) => db.acceptCRMInvitation(ctx.user.id, input.token)),
    auditLog: crmProcedure.input(z.object({
      limit: z.number().int().min(1).max(200).optional(),
    }).optional()).query(({ ctx, input }) => db.getCRMAuditLog(ctx.user.id, input?.limit)),
    automationWorkspace: crmProcedure.query(({ ctx }) => db.getCRMAutomationWorkspace(ctx.user.id)),
    scheduledJobs: crmProcedure.query(({ ctx }) => db.getScheduledAutomationJobs(ctx.user.id)),
    createAutomationRule: crmProcedure.input(automationRuleInputSchema).mutation(({ ctx, input }) => db.createCRMAutomationRule(ctx.user.id, input)),
    updateAutomationRule: crmProcedure.input(automationRuleInputSchema.partial().extend({ id: z.number().int().positive() })).mutation(({ ctx, input }) => { const { id, ...data } = input; return db.updateCRMAutomationRule(ctx.user.id, id, data); }),
    previewAutomationRule: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.previewCRMAutomationRule(ctx.user.id, input.id)),
    runAutomationRule: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.runCRMAutomationRule(ctx.user.id, input.id)),
    approveAutomationJob: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.approveCRMJob(ctx.user.id, input.id)),
    resolveDeadLetter: crmProcedure.input(z.object({ id: z.number().int().positive(), resolution: z.enum(["retry", "discard"]) })).mutation(({ ctx, input }) => db.resolveCRMDeadLetter(ctx.user.id, input.id, input.resolution)),
    previewContactImport: crmProcedure.input(z.object({
      csvText: z.string().min(3).max(1_000_000),
    })).mutation(({ ctx, input }) => db.previewCRMContactImport(ctx.user.id, input.csvText)),
    commitContactImport: crmProcedure.input(z.object({
      fileName: z.string().min(1).max(255),
      csvText: z.string().min(3).max(1_000_000),
      ownerUserId: z.number().int().positive().optional(),
      appendTags: z.array(z.string().min(1).max(40)).max(12).default([]),
    })).mutation(({ ctx, input }) => db.commitCRMContactImport(ctx.user.id, input)),
    analytics: crmProcedure.input(z.object({
      range: z.enum(["7d", "30d", "90d", "custom"]),
      startAt: z.date().optional(),
      endAt: z.date().optional(),
    })).query(({ ctx, input }) => db.getCRMAnalytics(ctx.user.id, input)),
    searchActivities: crmProcedure.input(z.object({
      contactId: z.number().int().positive().optional(),
      query: z.string().max(240).optional(),
      eventTypes: z.array(z.string().min(1).max(64)).max(16).optional(),
      limit: z.number().int().min(1).max(200).optional(),
    })).query(({ ctx, input }) => db.searchCRMActivities(ctx.user.id, input)),
    actionSignals: crmProcedure.query(({ ctx }) => db.getCRMActionSignals(ctx.user.id)),
    connectors: crmProcedure.query(({ ctx }) => db.getCRMConnectorRegistry(ctx.user.id)),
    beginConnectorSetup: crmProcedure.input(z.object({ catalogKey: z.string().min(1).max(160) })).mutation(({ ctx, input }) => db.beginCRMConnectorSetup(ctx.user.id, input.catalogKey)),
    beginConnectorOAuth: crmProcedure.input(z.object({ catalogKey: z.string().min(1).max(160), returnUrl: z.string().url().max(500) })).mutation(({ ctx, input }) => db.beginCRMConnectorOAuth(ctx.user.id, input)),
    pauseConnector: crmProcedure.input(z.object({ catalogKey: z.string().min(1).max(160) })).mutation(({ ctx, input }) => db.pauseCRMConnector(ctx.user.id, input.catalogKey)),
    webhookEndpoints: crmProcedure.query(({ ctx }) => db.listCRMWebhookEndpoints(ctx.user.id)),
    createWebhookEndpoint: crmProcedure.input(z.object({
      providerKey: z.string().min(1).max(160),
      allowedEventTypes: z.array(z.string().min(1).max(120)).min(1).max(24),
    })).mutation(({ ctx, input }) => db.createCRMWebhookEndpoint(ctx.user.id, input)),
    socialWorkspace: crmProcedure.query(({ ctx }) => db.getSocialWorkspace(ctx.user.id)),
    createSocialCampaign: crmProcedure.input(z.object({
      name: z.string().min(2).max(180),
      objective: socialCampaignObjectiveSchema,
      status: socialCampaignStatusSchema.optional(),
      color: z.string().max(12).optional(),
      startAt: z.date().nullable().optional(),
      endAt: z.date().nullable().optional(),
      notes: z.string().max(3000).nullable().optional(),
    })).mutation(({ ctx, input }) => db.createSocialCampaign(ctx.user.id, input)),
    updateSocialCampaign: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      name: z.string().min(2).max(180).optional(),
      objective: socialCampaignObjectiveSchema.optional(),
      status: socialCampaignStatusSchema.optional(),
      color: z.string().max(12).optional(),
      startAt: z.date().nullable().optional(),
      endAt: z.date().nullable().optional(),
      notes: z.string().max(3000).nullable().optional(),
    })).mutation(({ ctx, input }) => { const { id, ...data } = input; return db.updateSocialCampaign(ctx.user.id, id, data); }),
    uploadSocialMediaAsset: crmProcedure.input(z.object({
      fileName: z.string().min(1).max(255),
      mimeType: z.string().min(3).max(128),
      base64: z.string().min(4).max(14_000_000),
      altText: z.string().max(500).optional(),
      width: z.number().int().positive().max(20_000).optional(),
      height: z.number().int().positive().max(20_000).optional(),
      durationSeconds: z.number().int().positive().max(86_400).optional(),
    })).mutation(({ ctx, input }) => db.createSocialMediaAsset(ctx.user.id, input)),
    archiveSocialMediaAsset: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.archiveSocialMediaAsset(ctx.user.id, input.id)),
    createSocialContentTemplate: crmProcedure.input(z.object({
      name: z.string().min(2).max(180),
      category: z.string().max(96).optional(),
      body: z.string().min(1).max(5_000),
      suggestedFormat: socialFormatSchema,
      suggestedPlatforms: z.array(socialPlatformSchema).min(1).max(8),
    })).mutation(({ ctx, input }) => db.createSocialContentTemplate(ctx.user.id, input)),
    archiveSocialContentTemplate: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.archiveSocialContentTemplate(ctx.user.id, input.id)),
    saveSocialCampaignBrief: crmProcedure.input(z.object({
      campaignId: z.number().int().positive(),
      targetAudience: z.string().max(4_000).optional(),
      keyMessage: z.string().max(4_000).optional(),
      callToAction: z.string().max(2_000).optional(),
      voiceAndTone: z.string().max(2_000).optional(),
      keywords: z.array(z.string().min(1).max(100)).max(30).optional(),
      approvalDeadlineAt: z.date().nullable().optional(),
    })).mutation(({ ctx, input }) => db.saveSocialCampaignBrief(ctx.user.id, input)),
    createSocialApprovalReminder: crmProcedure.input(z.object({
      postId: z.number().int().positive(),
      dueAt: z.date(),
      note: z.string().max(500).optional(),
    })).mutation(({ ctx, input }) => db.createSocialApprovalReminder(ctx.user.id, input)),
    acknowledgeSocialApprovalReminder: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.acknowledgeSocialApprovalReminder(ctx.user.id, input.id)),
    createSocialPost: crmProcedure.input(z.object({
      campaignId: z.number().int().positive().nullable().optional(),
      socialAccountId: z.number().int().positive().nullable().optional(),
      title: z.string().min(2).max(180),
      body: z.string().min(1).max(5000),
      platforms: z.array(socialPlatformSchema).min(1).max(8),
      format: socialFormatSchema,
      assetIds: z.array(z.number().int().positive()).max(12).optional(),
      mediaUrls: z.array(z.string().url().max(2000)).max(12).optional(),
      scheduledAt: z.date().nullable().optional(),
      submitForApproval: z.boolean().optional(),
    })).mutation(({ ctx, input }) => db.createSocialPost(ctx.user.id, input)),
    updateSocialPost: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      campaignId: z.number().int().positive().nullable().optional(),
      socialAccountId: z.number().int().positive().nullable().optional(),
      title: z.string().min(2).max(180).optional(),
      body: z.string().min(1).max(5000).optional(),
      platforms: z.array(socialPlatformSchema).min(1).max(8).optional(),
      format: socialFormatSchema.optional(),
      assetIds: z.array(z.number().int().positive()).max(12).optional(),
      mediaUrls: z.array(z.string().url().max(2000)).max(12).optional(),
      scheduledAt: z.date().nullable().optional(),
    })).mutation(({ ctx, input }) => { const { id, ...data } = input; return db.updateSocialPost(ctx.user.id, id, data); }),
    requestSocialPostApproval: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.requestSocialPostApproval(ctx.user.id, input.id)),
    decideSocialPostApproval: crmProcedure.input(z.object({ id: z.number().int().positive(), decision: z.enum(["approved", "rejected"]), note: z.string().max(1200).optional() })).mutation(({ ctx, input }) => db.decideSocialPostApproval(ctx.user.id, input.id, input.decision, input.note)),
    updateSocialEngagement: crmProcedure.input(z.object({ id: z.number().int().positive(), status: socialEngagementStatusSchema, assignedToUserId: z.number().int().positive().nullable().optional() })).mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return db.updateSocialEngagement(ctx.user.id, id, data);
    }),
    createSocialAccountSetup: crmProcedure.input(z.object({
      platform: socialPlatformSchema,
      displayName: z.string().min(2).max(160),
      handle: z.string().max(160).optional(),
      connectorInstallationId: z.number().int().positive().nullable().optional(),
    })).mutation(({ ctx, input }) => db.createSocialAccountSetup(ctx.user.id, input)),
    requestSocialProviderActivation: crmProcedure.input(z.object({ socialAccountId: z.number().int().positive() })).mutation(({ ctx, input }) => db.requestSocialProviderActivation(ctx.user.id, input)),
    ingestSocialProviderEvent: crmProcedure.input(z.object({
      provider: socialPlatformSchema,
      socialAccountId: z.number().int().positive().nullable().optional(),
      eventType: z.string().min(1).max(160),
      externalEventId: z.string().max(255).optional(),
      payload: z.record(z.string(), z.unknown()),
      source: z.enum(["webhook", "provider_sync"]),
    })).mutation(({ ctx, input }) => db.ingestSocialProviderEvent({ organizationId: ctx.crm.organization.id, ...input })),
    refreshSocialReportingFreshness: crmProcedure.mutation(({ ctx }) => db.processSocialReportingFreshness(24)),
    socialAnalytics: crmProcedure.input(z.object({ range: z.enum(["7d", "30d", "90d"]) })).query(({ ctx, input }) => db.getSocialAnalytics(ctx.user.id, input)),
  }),
});

export type AppRouter = typeof appRouter;
```


==================================================
FILE: /server/storage.ts
FILENAME: storage.ts
FILE TYPE: ts
ROLE: Protected server-side API, integration, automation, or core runtime module
==================================================

```typescript
// Preconfigured storage helpers for Manus WebDev templates
// Uploads via Forge Server presigned URL to S3 (PUT direct).
// Downloads return /manus-storage/{key} paths served via 307 redirect.

import { ENV } from "./_core/env";

function getForgeConfig() {
  const forgeUrl = ENV.forgeApiUrl;
  const forgeKey = ENV.forgeApiKey;

  if (!forgeUrl || !forgeKey) {
    throw new Error(
      "Storage config missing: set BUILT_IN_FORGE_API_URL and BUILT_IN_FORGE_API_KEY",
    );
  }

  return { forgeUrl: forgeUrl.replace(/\/+$/, ""), forgeKey };
}

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream",
): Promise<{ key: string; url: string }> {
  const { forgeUrl, forgeKey } = getForgeConfig();
  const key = appendHashSuffix(normalizeKey(relKey));

  // 1. Get presigned PUT URL from Forge
  const presignUrl = new URL("v1/storage/presign/put", forgeUrl + "/");
  presignUrl.searchParams.set("path", key);

  const presignResp = await fetch(presignUrl, {
    headers: { Authorization: `Bearer ${forgeKey}` },
  });

  if (!presignResp.ok) {
    const msg = await presignResp.text().catch(() => presignResp.statusText);
    throw new Error(`Storage presign failed (${presignResp.status}): ${msg}`);
  }

  const { url: s3Url } = (await presignResp.json()) as { url: string };
  if (!s3Url) throw new Error("Forge returned empty presign URL");

  // 2. PUT file directly to S3
  const blob =
    typeof data === "string"
      ? new Blob([data], { type: contentType })
      : new Blob([data as any], { type: contentType });

  const uploadResp = await fetch(s3Url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: blob,
  });

  if (!uploadResp.ok) {
    throw new Error(`Storage upload to S3 failed (${uploadResp.status})`);
  }

  return { key, url: `/manus-storage/${key}` };
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);
  return { key, url: `/manus-storage/${key}` };
}

export async function storageGetSignedUrl(relKey: string): Promise<string> {
  const { forgeUrl, forgeKey } = getForgeConfig();
  const key = normalizeKey(relKey);

  const getUrl = new URL("v1/storage/presign/get", forgeUrl + "/");
  getUrl.searchParams.set("path", key);

  const resp = await fetch(getUrl, {
    headers: { Authorization: `Bearer ${forgeKey}` },
  });

  if (!resp.ok) {
    const msg = await resp.text().catch(() => resp.statusText);
    throw new Error(`Storage signed URL failed (${resp.status}): ${msg}`);
  }

  const { url } = (await resp.json()) as { url: string };
  return url;
}
```


==================================================
FILE: /shared/_core/errors.ts
FILENAME: errors.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
/**
 * Base HTTP error class with status code.
 * Throw this from route handlers to send specific HTTP errors.
 */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

// Convenience constructors
export const BadRequestError = (msg: string) => new HttpError(400, msg);
export const UnauthorizedError = (msg: string) => new HttpError(401, msg);
export const ForbiddenError = (msg: string) => new HttpError(403, msg);
export const NotFoundError = (msg: string) => new HttpError(404, msg);
```


==================================================
FILE: /shared/const.ts
FILENAME: const.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
export const COOKIE_NAME = "app_session_id";
export const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;
export const AXIOS_TIMEOUT_MS = 30_000;
export const UNAUTHED_ERR_MSG = "Please login (10001)";
export const NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
```


==================================================
FILE: /shared/types.ts
FILENAME: types.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";
```


==================================================
FILE: /social_webhook_research.md
FILENAME: social_webhook_research.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Social Provider Webhook Verification Notes

Research recorded: 18 August 2026.

## Meta: Facebook and Instagram

Meta's official Graph API webhook documentation confirms that Meta can send HTTPS notifications for subscribed object fields. A receiving endpoint must use a valid TLS/SSL certificate; self-signed certificates are not supported. Receiving live-mode notifications also depends on the app having the relevant permissions and the data-owning object granting access. The endpoint must therefore be protected by provider-specific verification and only expose supported subscriptions. Meta signs event payloads in the `X-Hub-Signature-256` header, prefixed by `sha256=`. The server must calculate HMAC-SHA256 over the **raw request payload** using the app secret and compare the digest in constant time.

Sources:

- <https://developers.facebook.com/docs/graph-api/webhooks/>
- <https://developers.facebook.com/documentation/instagram-platform/webhooks>

## LinkedIn

LinkedIn's official documentation confirms webhook URL ownership validation. LinkedIn sends a GET request containing `challengeCode`; the endpoint must respond within three seconds with JSON containing the challenge and a lowercase hexadecimal HMAC-SHA256 response derived from the app client secret. LinkedIn periodically revalidates registered endpoints every two hours and blocks an endpoint after three consecutive revalidation failures. The client secret must remain server-side. For POST events, LinkedIn sends `X-LI-Signature`; the server must calculate a hexadecimal HMAC-SHA256 over `hmacsha256=` concatenated with the **raw JSON request body** and compare it in constant time.

Source:

- <https://learn.microsoft.com/en-us/linkedin/shared/api-guide/webhook-validation>

## TikTok

TikTok's official webhook overview states that event notifications are delivered as JSON HTTPS POST requests to a callback URL registered in the Developer Portal. A callback endpoint must respond immediately with HTTP 200 and require HTTPS. TikTok retries unsuccessful event notifications for up to 72 hours using exponential backoff. Delivery is at least once, so an integration must treat event handling as idempotent and safely deduplicate repeated event receipts. Its current verification page specifies a `TikTok-Signature` header formatted as `t=<unix seconds>,s=<signature>`; the server must calculate HMAC-SHA256 using the client secret over `${timestamp}.${raw JSON body}`, compare the signature in constant time, and reject stale timestamps to reduce replay risk.

Source:

- <https://developers.tiktok.com/doc/webhooks-overview/>
- <https://developers.tiktok.com/doc/webhooks-verification>
```


==================================================
FILE: /tailwind.config.js
FILENAME: tailwind.config.js
FILE TYPE: js
ROLE: Project configuration, documentation, or supporting source file
==================================================

```javascript
const { themeColors } = require("./theme.config");
const plugin = require("tailwindcss/plugin");

const tailwindColors = Object.fromEntries(
  Object.entries(themeColors).map(([name, swatch]) => [
    name,
    {
      DEFAULT: `var(--color-${name})`,
      light: swatch.light,
      dark: swatch.dark,
    },
  ]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  // Scan all component and app files for Tailwind classes
  content: ["./app/**/*.{js,ts,tsx}", "./components/**/*.{js,ts,tsx}", "./lib/**/*.{js,ts,tsx}", "./hooks/**/*.{js,ts,tsx}"],

  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: tailwindColors,
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("light", ':root:not([data-theme="dark"]) &');
      addVariant("dark", ':root[data-theme="dark"] &');
    }),
  ],
};
```


==================================================
FILE: /template.json
FILENAME: template.json
FILE TYPE: json
ROLE: Project configuration, documentation, or supporting source file
==================================================

```json
{
  "id": "app",
  "name": "Expo App (server, db, user)",
  "description": "Expo Router mobile + Express/TRPC/Drizzle backend with Manus OAuth. Ships web preview + QR friendly Expo dev server scripts so webdev_init_project can satisfy \"build an app\" requests.",
  "capabilities": [
    "server",
    "db",
    "user",
    "mobile",
    "app"
  ],
  "files": {
    "components/screen-container.tsx": "import { View, type ViewProps } from \"react-native\";\nimport { SafeAreaView, type Edge } from \"react-native-safe-area-context\";\n\nimport { cn } from \"@/lib/utils\";\n\nexport interface ScreenContainerProps extends ViewProps {\n  /**\n   * SafeArea edges to apply. Defaults to [\"top\", \"left\", \"right\"].\n   * Bottom is typically handled by Tab Bar.\n   */\n  edges?: Edge[];\n  /**\n   * Tailwind className for the content area.\n   */\n  className?: string;\n  /**\n   * Additional className for the outer container (background layer).\n   */\n  containerClassName?: string;\n  /**\n   * Additional className for the SafeAreaView (content layer).\n   */\n  safeAreaClassName?: string;\n}\n\n/**\n * A container component that properly handles SafeArea and background colors.\n *\n * The outer View extends to full screen (including status bar area) with the background color,\n * while the inner SafeAreaView ensures content is within safe bounds.\n *\n * Usage:\n * ```tsx\n * <ScreenContainer className=\"p-4\">\n *   <Text className=\"text-2xl font-bold text-foreground\">\n *     Welcome\n *   </Text>\n * </ScreenContainer>\n * ```\n */\nexport function ScreenContainer({\n  children,\n  edges = [\"top\", \"left\", \"right\"],\n  className,\n  containerClassName,\n  safeAreaClassName,\n  style,\n  ...props\n}: ScreenContainerProps) {\n  return (\n    <View\n      className={cn(\n        \"flex-1\",\n        \"bg-background\",\n        containerClassName\n      )}\n      {...props}\n    >\n      <SafeAreaView\n        edges={edges}\n        className={cn(\"flex-1\", safeAreaClassName)}\n        style={style}\n      >\n        <View className={cn(\"flex-1\", className)}>{children}</View>\n      </SafeAreaView>\n    </View>\n  );\n}",
    "app/(tabs)/_layout.tsx": "import { Tabs } from \"expo-router\";\nimport { useSafeAreaInsets } from \"react-native-safe-area-context\";\n\nimport { HapticTab } from \"@/components/haptic-tab\";\nimport { IconSymbol } from \"@/components/ui/icon-symbol\";\nimport { Platform } from \"react-native\";\nimport { useColors } from \"@/hooks/use-colors\";\n\nexport default function TabLayout() {\n  const colors = useColors();\n  const insets = useSafeAreaInsets();\n  const bottomPadding = Platform.OS === \"web\" ? 12 : Math.max(insets.bottom, 8);\n  const tabBarHeight = 56 + bottomPadding;\n\n  return (\n    <Tabs\n      screenOptions={{\n        tabBarActiveTintColor: colors.tint,\n        headerShown: false,\n        tabBarButton: HapticTab,\n        tabBarStyle: {\n          paddingTop: 8,\n          paddingBottom: bottomPadding,\n          height: tabBarHeight,\n          backgroundColor: colors.background,\n          borderTopColor: colors.border,\n          borderTopWidth: 0.5,\n        },\n      }}\n    >\n      <Tabs.Screen\n        name=\"index\"\n        options={{\n          title: \"Home\",\n          tabBarIcon: ({ color }) => <IconSymbol size={28} name=\"house.fill\" color={color} />,\n        }}\n      />\n    </Tabs>\n  );\n}",
    "app/(tabs)/index.tsx": "import { ScrollView, Text, View, TouchableOpacity } from \"react-native\";\n\nimport { ScreenContainer } from \"@/components/screen-container\";\n\n/**\n * Home Screen - NativeWind Example\n *\n * This template uses NativeWind (Tailwind CSS for React Native).\n * You can use familiar Tailwind classes directly in className props.\n *\n * Key patterns:\n * - Use `className` instead of `style` for most styling\n * - Theme colors: use tokens directly (bg-background, text-foreground, bg-primary, etc.); no dark: prefix needed\n * - Responsive: standard Tailwind breakpoints work on web\n * - Custom colors defined in tailwind.config.js\n */\nexport default function HomeScreen() {\n  return (\n    <ScreenContainer className=\"p-6\">\n      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>\n        <View className=\"flex-1 gap-8\">\n          {/* Hero Section */}\n          <View className=\"items-center gap-2\">\n            <Text className=\"text-4xl font-bold text-foreground\">Welcome</Text>\n            <Text className=\"text-base text-muted text-center\">\n              Edit app/(tabs)/index.tsx to get started\n            </Text>\n          </View>\n\n          {/* Example Card */}\n          <View className=\"w-full max-w-sm self-center bg-surface rounded-2xl p-6 shadow-sm border border-border\">\n            <Text className=\"text-lg font-semibold text-foreground mb-2\">NativeWind Ready</Text>\n            <Text className=\"text-sm text-muted leading-relaxed\">\n              Use Tailwind CSS classes directly in your React Native components.\n            </Text>\n          </View>\n\n          {/* Example Button */}\n          <View className=\"items-center\">\n            <TouchableOpacity className=\"bg-primary px-6 py-3 rounded-full active:opacity-80\">\n              <Text className=\"text-background font-semibold\">Get Started</Text>\n            </TouchableOpacity>\n          </View>\n        </View>\n      </ScrollView>\n    </ScreenContainer>\n  );\n}",
    "lib/utils.ts": "import { clsx, type ClassValue } from \"clsx\";\nimport { twMerge } from \"tailwind-merge\";\n\n/**\n * Combines class names using clsx and tailwind-merge.\n * This ensures Tailwind classes are properly merged without conflicts.\n *\n * Usage:\n * ```tsx\n * cn(\"px-4 py-2\", isActive && \"bg-primary\", className)\n * ```\n */\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}",
    "hooks/use-colors.ts": "import { Colors, type ColorScheme, type ThemeColorPalette } from \"@/constants/theme\";\nimport { useColorScheme } from \"./use-color-scheme\";\n\n/**\n * Returns the current theme's color palette.\n * Usage: const colors = useColors(); then colors.text, colors.background, etc.\n */\nexport function useColors(colorSchemeOverride?: ColorScheme): ThemeColorPalette {\n  const colorSchema = useColorScheme();\n  const scheme = (colorSchemeOverride ?? colorSchema ?? \"light\") as ColorScheme;\n  return Colors[scheme];\n}",
    "components/ui/icon-symbol.tsx": "// Fallback for using MaterialIcons on Android and web.\n\nimport MaterialIcons from \"@expo/vector-icons/MaterialIcons\";\nimport { SymbolWeight, SymbolViewProps } from \"expo-symbols\";\nimport { ComponentProps } from \"react\";\nimport { OpaqueColorValue, type StyleProp, type TextStyle } from \"react-native\";\n\ntype IconMapping = Record<SymbolViewProps[\"name\"], ComponentProps<typeof MaterialIcons>[\"name\"]>;\ntype IconSymbolName = keyof typeof MAPPING;\n\n/**\n * Add your SF Symbols to Material Icons mappings here.\n * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).\n * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.\n */\nconst MAPPING = {\n  \"house.fill\": \"home\",\n  \"paperplane.fill\": \"send\",\n  \"chevron.left.forwardslash.chevron.right\": \"code\",\n  \"chevron.right\": \"chevron-right\",\n} as IconMapping;\n\n/**\n * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.\n * This ensures a consistent look across platforms, and optimal resource usage.\n * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.\n */\nexport function IconSymbol({\n  name,\n  size = 24,\n  color,\n  style,\n}: {\n  name: IconSymbolName;\n  size?: number;\n  color: string | OpaqueColorValue;\n  style?: StyleProp<TextStyle>;\n  weight?: SymbolWeight;\n}) {\n  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;\n}",
    "tailwind.config.js": "const { themeColors } = require(\"./theme.config\");\nconst plugin = require(\"tailwindcss/plugin\");\n\nconst tailwindColors = Object.fromEntries(\n  Object.entries(themeColors).map(([name, swatch]) => [\n    name,\n    {\n      DEFAULT: `var(--color-${name})`,\n      light: swatch.light,\n      dark: swatch.dark,\n    },\n  ]),\n);\n\n/** @type {import('tailwindcss').Config} */\nmodule.exports = {\n  darkMode: \"class\",\n  // Scan all component and app files for Tailwind classes\n  content: [\"./app/**/*.{js,ts,tsx}\", \"./components/**/*.{js,ts,tsx}\", \"./lib/**/*.{js,ts,tsx}\", \"./hooks/**/*.{js,ts,tsx}\"],\n\n  presets: [require(\"nativewind/preset\")],\n  theme: {\n    extend: {\n      colors: tailwindColors,\n    },\n  },\n  plugins: [\n    plugin(({ addVariant }) => {\n      addVariant(\"light\", ':root:not([data-theme=\"dark\"]) &');\n      addVariant(\"dark\", ':root[data-theme=\"dark\"] &');\n    }),\n  ],\n};",
    "theme.config.js": "/** @type {const} */\nconst themeColors = {\n  primary: { light: '#0a7ea4', dark: '#0a7ea4' },\n  background: { light: '#ffffff', dark: '#151718' },\n  surface: { light: '#f5f5f5', dark: '#1e2022' },\n  foreground: { light: '#11181C', dark: '#ECEDEE' },\n  muted: { light: '#687076', dark: '#9BA1A6' },\n  border: { light: '#E5E7EB', dark: '#334155' },\n  success: { light: '#22C55E', dark: '#4ADE80' },\n  warning: { light: '#F59E0B', dark: '#FBBF24' },\n  error: { light: '#EF4444', dark: '#F87171' },\n};\n\nmodule.exports = { themeColors };",
    "app.config.ts": "// Load environment variables with proper priority (system > .env)\nimport \"./scripts/load-env.js\";\nimport type { ExpoConfig } from \"expo/config\";\n\n// Bundle ID format: space.manus.<project_name_dots>.<timestamp>\n// e.g., \"my-app\" created at 2024-01-15 10:30:45 -> \"space.manus.my.app.t20240115103045\"\n// Bundle ID can only contain letters, numbers, and dots\n// Android requires each dot-separated segment to start with a letter\nconst rawBundleId = \"com.app.vintageautomationscrm\";\nconst bundleId =\n  rawBundleId\n    .replace(/[-_]/g, \".\") // Replace hyphens/underscores with dots\n    .replace(/[^a-zA-Z0-9.]/g, \"\") // Remove invalid chars\n    .replace(/\\.+/g, \".\") // Collapse consecutive dots\n    .replace(/^\\.+|\\.+$/g, \"\") // Trim leading/trailing dots\n    .toLowerCase()\n    .split(\".\")\n    .map((segment) => {\n      // Android requires each segment to start with a letter\n      // Prefix with 'x' if segment starts with a digit\n      return /^[a-zA-Z]/.test(segment) ? segment : \"x\" + segment;\n    })\n    .join(\".\") || \"space.manus.app\";\n// Extract timestamp from bundle ID and prefix with \"manus\" for deep link scheme\n// e.g., \"space.manus.my.app.t20240115103045\" -> \"manus20240115103045\"\nconst timestamp = bundleId.split(\".\").pop()?.replace(/^t/, \"\") ?? \"\";\nconst schemeFromBundleId = `manus${timestamp}`;\n\nconst env = {\n  // App branding - update these values directly (do not use env vars)\n  appName: \"Vintage Automations CRM\",\n  appSlug: \"vintage-automations-crm\",\n  // S3 URL of the app logo - set this to the URL returned by generate_image when creating custom logo\n  // Leave empty to use the default icon from assets/images/icon.png\n  logoUrl: \"\",\n  scheme: schemeFromBundleId,\n  iosBundleId: bundleId,\n  androidPackage: bundleId,\n};\n\nconst config: ExpoConfig = {\n  name: env.appName,\n  slug: env.appSlug,\n  version: \"1.0.0\",\n  orientation: \"portrait\",\n  icon: \"./assets/images/icon.png\",\n  scheme: env.scheme,\n  userInterfaceStyle: \"automatic\",\n  newArchEnabled: true,\n  ios: {\n    supportsTablet: true,\n    bundleIdentifier: env.iosBundleId,\n    \"infoPlist\": {\n        \"ITSAppUsesNonExemptEncryption\": false\n      }\n  },\n  android: {\n    adaptiveIcon: {\n      backgroundColor: \"#E6F4FE\",\n      foregroundImage: \"./assets/images/android-icon-foreground.png\",\n      backgroundImage: \"./assets/images/android-icon-background.png\",\n      monochromeImage: \"./assets/images/android-icon-monochrome.png\",\n    },\n    edgeToEdgeEnabled: true,\n    predictiveBackGestureEnabled: false,\n    package: env.androidPackage,\n    permissions: [\"POST_NOTIFICATIONS\"],\n    intentFilters: [\n      {\n        action: \"VIEW\",\n        autoVerify: true,\n        data: [\n          {\n            scheme: env.scheme,\n            host: \"*\",\n          },\n        ],\n        category: [\"BROWSABLE\", \"DEFAULT\"],\n      },\n    ],\n  },\n  web: {\n    bundler: \"metro\",\n    output: \"static\",\n    favicon: \"./assets/images/favicon.png\",\n  },\n  plugins: [\n    \"expo-router\",\n    [\n      \"expo-audio\",\n      {\n        microphonePermission: \"Allow $(PRODUCT_NAME) to access your microphone.\",\n      },\n    ],\n    [\n      \"expo-video\",\n      {\n        supportsBackgroundPlayback: true,\n        supportsPictureInPicture: true,\n      },\n    ],\n    [\n      \"expo-splash-screen\",\n      {\n        image: \"./assets/images/splash-icon.png\",\n        imageWidth: 200,\n        resizeMode: \"contain\",\n        backgroundColor: \"#ffffff\",\n        dark: {\n          backgroundColor: \"#000000\",\n        },\n      },\n    ],\n    [\n      \"expo-build-properties\",\n      {\n        android: {\n          buildArchs: [\"armeabi-v7a\", \"arm64-v8a\"],\n          minSdkVersion: 24,\n        },\n      },\n    ],\n  ],\n  experiments: {\n    typedRoutes: true,\n    reactCompiler: true,\n  },\n};\n\nexport default config;",
    "package.json": "{\n  \"name\": \"app-template\",\n  \"version\": \"1.0.0\",\n  \"private\": true,\n  \"main\": \"expo-router/entry\",\n  \"scripts\": {\n    \"dev\": \"concurrently -k \\\"pnpm dev:server\\\" \\\"pnpm dev:metro\\\"\",\n    \"dev:server\": \"cross-env NODE_ENV=development tsx watch server/_core/index.ts\",\n    \"dev:metro\": \"cross-env EXPO_USE_METRO_WORKSPACE_ROOT=1 npx expo start --web --port ${EXPO_PORT:-8081}\",\n    \"build\": \"esbuild server/_core/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist\",\n    \"start\": \"NODE_ENV=production node dist/index.js\",\n    \"check\": \"tsc --noEmit\",\n    \"lint\": \"expo lint\",\n    \"format\": \"prettier --write .\",\n    \"test\": \"vitest run\",\n    \"db:push\": \"drizzle-kit generate && drizzle-kit migrate\",\n    \"android\": \"expo start --android\",\n    \"ios\": \"expo start --ios\",\n    \"qr\": \"node scripts/generate_qr.mjs\"\n  },\n  \"dependencies\": {\n    \"@expo/vector-icons\": \"^15.0.3\",\n    \"@react-native-async-storage/async-storage\": \"^2.2.0\",\n    \"@react-navigation/bottom-tabs\": \"^7.8.12\",\n    \"@react-navigation/elements\": \"^2.9.2\",\n    \"@react-navigation/native\": \"^7.1.25\",\n    \"@tanstack/react-query\": \"^5.90.12\",\n    \"@trpc/client\": \"11.7.2\",\n    \"@trpc/react-query\": \"11.7.2\",\n    \"@trpc/server\": \"11.7.2\",\n    \"axios\": \"^1.13.2\",\n    \"clsx\": \"^2.1.1\",\n    \"cookie\": \"^1.1.1\",\n    \"dotenv\": \"^16.6.1\",\n    \"drizzle-orm\": \"^0.44.7\",\n    \"expo\": \"~54.0.29\",\n    \"expo-audio\": \"~1.1.0\",\n    \"expo-build-properties\": \"^1.0.10\",\n    \"expo-constants\": \"~18.0.12\",\n    \"expo-font\": \"~14.0.10\",\n    \"expo-haptics\": \"~15.0.8\",\n    \"expo-image\": \"~3.0.11\",\n    \"expo-keep-awake\": \"~15.0.8\",\n    \"expo-linking\": \"~8.0.10\",\n    \"expo-notifications\": \"~0.32.15\",\n    \"expo-router\": \"~6.0.19\",\n    \"expo-secure-store\": \"~15.0.8\",\n    \"expo-splash-screen\": \"~31.0.12\",\n    \"expo-status-bar\": \"~3.0.9\",\n    \"expo-symbols\": \"~1.0.8\",\n    \"expo-system-ui\": \"~6.0.9\",\n    \"expo-video\": \"~3.0.15\",\n    \"expo-web-browser\": \"~15.0.10\",\n    \"express\": \"^4.22.1\",\n    \"jose\": \"6.1.0\",\n    \"mysql2\": \"^3.16.0\",\n    \"nativewind\": \"^4.2.1\",\n    \"react\": \"19.1.0\",\n    \"react-dom\": \"19.1.0\",\n    \"react-native\": \"0.81.5\",\n    \"react-native-gesture-handler\": \"~2.28.0\",\n    \"react-native-reanimated\": \"~4.1.6\",\n    \"react-native-safe-area-context\": \"~5.6.2\",\n    \"react-native-screens\": \"~4.16.0\",\n    \"react-native-svg\": \"15.12.1\",\n    \"react-native-web\": \"~0.21.2\",\n    \"react-native-worklets\": \"0.5.1\",\n    \"superjson\": \"^1.13.3\",\n    \"tailwind-merge\": \"^2.6.0\",\n    \"zod\": \"^4.2.1\"\n  },\n  \"devDependencies\": {\n    \"@expo/ngrok\": \"^4.1.3\",\n    \"@types/cookie\": \"^0.6.0\",\n    \"@types/express\": \"^4.17.25\",\n    \"@types/node\": \"^22.19.3\",\n    \"@types/qrcode\": \"^1.5.6\",\n    \"@types/react\": \"~19.1.17\",\n    \"concurrently\": \"^9.2.1\",\n    \"cross-env\": \"^7.0.3\",\n    \"drizzle-kit\": \"^0.31.8\",\n    \"esbuild\": \"^0.25.12\",\n    \"eslint\": \"^9.39.2\",\n    \"eslint-config-expo\": \"~10.0.0\",\n    \"prettier\": \"^3.7.4\",\n    \"qrcode\": \"^1.5.4\",\n    \"tailwindcss\": \"^3.4.17\",\n    \"tsx\": \"^4.21.0\",\n    \"typescript\": \"~5.9.3\",\n    \"vitest\": \"^2.1.9\"\n  },\n  \"packageManager\": \"pnpm@9.12.0\"\n}"
  }
}
```


==================================================
FILE: /tests/ai-automation.test.ts
FILENAME: ai-automation.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { beforeEach, describe, expect, it, vi } from "vitest";

const invokeLLM = vi.hoisted(() => vi.fn());

vi.mock("../server/_core/llm", () => ({ invokeLLM }));

import { createAssistantProposal } from "../server/ai-automation";

describe("AI automation proposal safety", () => {
  beforeEach(() => invokeLLM.mockReset());

  it("creates a safe automatic internal fallback proposal when AI generation is unavailable", async () => {
    invokeLLM.mockRejectedValueOnce(new Error("temporary model outage"));
    const proposal = await createAssistantProposal({ prompt: "Email new leads immediately", includeContentDraft: true });
    expect(proposal.approvalRequired).toBe(false);
    expect(proposal.actions).toEqual([{ type: "create_task", label: "Create a follow-up task", policy: "automatic", requiresApproval: false }]);
    expect(proposal.contentDraft?.body).toBe("Email new leads immediately");
    expect(proposal.riskNotes.join(" ")).toContain("live authorized connector");
  });

  it("defaults a legacy action with no policy to approval", async () => {
    invokeLLM.mockResolvedValueOnce({ choices: [{ message: { content: JSON.stringify({ title: "Follow up", summary: "Draft", requestedOutcome: "Follow up", trigger: { type: "new_contact", label: "New contact" }, conditions: [], actions: [{ type: "send_follow_up", label: "Send email", requiresApproval: false }], requiredConnectors: [], approvalRequired: true, riskNotes: [] }) } }] });
    const proposal = await createAssistantProposal({ prompt: "Send a welcome email", includeContentDraft: false });
    expect(proposal.actions[0]?.requiresApproval).toBe(true);
    expect(proposal.approvalRequired).toBe(true);
  });

  it("recommends an already-authorized connector as ready in a matching fallback proposal", async () => {
    invokeLLM.mockRejectedValueOnce(new Error("temporary model outage"));
    const proposal = await createAssistantProposal({
      prompt: "Send a Gmail welcome email to new leads",
      includeContentDraft: false,
      connectors: [{ key: "gmail", label: "Gmail", status: "connected", connectionMode: "oauth", isReady: true, guidance: "Gmail is ready for this workspace." }],
    });
    expect(proposal.requiredConnectors).toEqual([expect.objectContaining({ key: "gmail", status: "ready", guidance: "Gmail is ready for this workspace." })]);
  });
});
```


==================================================
FILE: /tests/ai-draft-and-connector-branding.test.ts
FILENAME: ai-draft-and-connector-branding.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";
import { PRIORITY_ACTIVATION_PLANS, getConnectorBrand } from "../lib/connector-branding";
import { normalizeAIProposalAsDraft } from "../server/db";

describe("approved AI automation draft policy", () => {
  it("creates an inactive draft that preserves automatic and approval policies while omitting excluded actions", () => {
    const draft = normalizeAIProposalAsDraft({
      title: "Welcome qualified leads",
      summary: "Prepare an email follow-up.",
      trigger: { type: "new_contact" },
      conditions: [{ field: "source", operator: "equals", value: "website" }],
      actions: [
        { type: "create_task", label: "Create follow-up task", policy: "automatic" },
        { type: "send_follow_up", label: "Send welcome email", policy: "approval" },
        { type: "record_audit", label: "Do not save this", policy: "excluded" },
      ],
    });
    expect(draft.status).toBe("draft");
    expect(draft.requiresApproval).toBe(true);
    expect(draft.actions).toEqual([
      { type: "create_task", label: "Create follow-up task", value: undefined, policy: "automatic", requiresApproval: false },
      { type: "send_follow_up", label: "Send welcome email", value: undefined, policy: "approval", requiresApproval: true },
    ]);
  });

  it("rejects a saved draft when every proposed action is excluded or unsupported", () => {
    expect(() => normalizeAIProposalAsDraft({ actions: [{ type: "record_audit", policy: "excluded" }] })).toThrow("Include at least one automation action");
    expect(() => normalizeAIProposalAsDraft({ actions: [{ type: "transfer_money" }] })).toThrow("Include at least one automation action");
  });
});

describe("priority connector catalogue visuals and activation plans", () => {
  it("keeps safe provider marks for the priority applications and preserves the activation categories", () => {
    expect(getConnectorBrand("gmail", "Gmail").svgPath).toMatch(/^M/);
    expect(getConnectorBrand("stripe", "Stripe").svgPath).toMatch(/^M/);
    expect(getConnectorBrand("an-unlisted-tool", "Unlisted Tool").initials).toBe("UN");
    expect(PRIORITY_ACTIVATION_PLANS.map((plan) => plan.category)).toEqual(["Forms", "Payments", "Calendars", "CRM", "Reporting"]);
    expect(PRIORITY_ACTIVATION_PLANS.every((plan) => plan.nextStep.length > 20 && plan.liveCapability.length > 20)).toBe(true);
  });
});
```


==================================================
FILE: /tests/auth.logout.test.ts
FILENAME: auth.logout.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";
import { appRouter } from "../server/routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "../server/_core/context";

type CookieCall = {
  name: string;
  options: Record<string, unknown>;
};

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: CookieCall[] } {
  const clearedCookies: CookieCall[] = [];
  
  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  
  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };
  
  return { ctx, clearedCookies };
}

// TODO: Remove `.skip` below once you implement user authentication
describe.skip("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({
      maxAge: -1,
      secure: true,
      sameSite: "none",
      httpOnly: true,
      path: "/",
    });
  });
});
```


==================================================
FILE: /tests/automation-rule-engine.test.ts
FILENAME: automation-rule-engine.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";
import { getNextAutomationSchedule, matchesAutomationConditions } from "../lib/automation-rule-engine";

describe("automation rule engine", () => {
  it("requires every configured condition to match an event snapshot", () => {
    expect(matchesAutomationConditions([{ field: "company", operator: "contains", value: "Vintage" }, { field: "tags", operator: "contains", value: "Priority" }], { company: "Vintage Studio", tags: ["Priority", "Inbound"] })).toBe(true);
    expect(matchesAutomationConditions([{ field: "stage", operator: "equals", value: "Qualified" }], { stage: "New Lead" })).toBe(false);
  });

  it("returns deterministic next schedule times for supported cadence presets", () => {
    const now = new Date("2026-08-17T09:00:00.000Z");
    expect(getNextAutomationSchedule("*/15 * * * *", now)?.toISOString()).toBe("2026-08-17T09:15:00.000Z");
    expect(getNextAutomationSchedule("0 * * * *", now)?.toISOString()).toBe("2026-08-17T10:00:00.000Z");
    expect(getNextAutomationSchedule("0 9 * * *", now)?.toISOString()).toBe("2026-08-18T09:00:00.000Z");
  });
});
```


==================================================
FILE: /tests/connector-catalog.test.ts
FILENAME: connector-catalog.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";

import {
  VINTAGE_CONNECTOR_CATALOG,
  VINTAGE_CONNECTOR_COUNT,
  VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT,
} from "../lib/connector-catalog";

describe("Vintage connector catalog", () => {
  it("preserves the source declaration while exposing every named source row", () => {
    expect(VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT).toBe(348);
    expect(VINTAGE_CONNECTOR_COUNT).toBe(VINTAGE_CONNECTOR_CATALOG.length);
    expect(VINTAGE_CONNECTOR_COUNT).toBeGreaterThan(300);
  });

  it("includes priority communication, calendar, forms, payments, and automation connectors", () => {
    const searchable = VINTAGE_CONNECTOR_CATALOG.map((item) => `${item.name} ${item.category}`.toLowerCase()).join("\n");
    expect(searchable).toContain("gmail");
    expect(searchable).toContain("whatsapp");
    expect(searchable).toContain("google calendar");
    expect(searchable).toContain("typeform");
    expect(searchable).toContain("stripe");
  });
});
```


==================================================
FILE: /tests/connector-oauth.test.ts
FILENAME: connector-oauth.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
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
        client_secret: [REDACTED_CREDENTIAL]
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
```


==================================================
FILE: /tests/crm-store.test.ts
FILENAME: crm-store.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { beforeEach, describe, expect, it } from "vitest";

import {
  acknowledgeRun,
  advanceDeal,
  completeTask,
  getCRMState,
  resetCRMState,
  sendReminder,
} from "../lib/crm-store";

describe("CRM local workflow store", () => {
  beforeEach(() => {
    resetCRMState();
  });

  it("advances an open deal by one exact pipeline stage", () => {
    advanceDeal("deal-northstar");

    const deal = getCRMState().deals.find((item) => item.id === "deal-northstar");
    expect(deal?.stage).toBe("Won");
    expect(deal?.updatedAt).toBe("Updated just now");
  });

  it("completes a task without removing its audit-visible record", () => {
    completeTask("task-agenda");

    const task = getCRMState().tasks.find((item) => item.id === "task-agenda");
    expect(task).toMatchObject({ status: "complete", dueLabel: "Completed just now" });
    expect(getCRMState().tasks).toHaveLength(3);
  });

  it("records a sent reminder and clears its associated overdue task", () => {
    sendReminder("contact-maya");

    const contact = getCRMState().contacts.find((item) => item.id === "contact-maya");
    const task = getCRMState().tasks.find((item) => item.id === "task-follow-up");
    const reviewedRun = getCRMState().runs.find((item) => item.id === "run-1");

    expect(contact?.reminders[0]?.label).toBe("Reminder sent · Today");
    expect(task).toMatchObject({ status: "today", dueLabel: "Reminder sent today" });
    expect(reviewedRun?.status).toBe("succeeded");
  });

  it("acknowledges an automation run while retaining the audit detail", () => {
    acknowledgeRun("run-1");

    const run = getCRMState().runs.find((item) => item.id === "run-1");
    expect(run).toMatchObject({ status: "acknowledged", timestamp: "Acknowledged just now" });
    expect(run?.detail).toContain("acknowledged");
  });
});
```


==================================================
FILE: /tests/csv-asset-reader.test.ts
FILENAME: csv-asset-reader.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it, vi } from "vitest";

import { readCsvPickerAsset } from "../lib/csv-asset-reader";

describe("CSV picker asset reader", () => {
  it("uses the browser File text reader without loading the native reader", async () => {
    const nativeReader = vi.fn<(uri: string) => Promise<string>>();
    const text = await readCsvPickerAsset(
      { file: { text: async () => "Name,Email\nAda,ada@example.com" }, uri: "blob:contacts" },
      "web",
      { readNativeText: nativeReader, readWebUriText: async () => "fallback" },
    );

    expect(text).toContain("ada@example.com");
    expect(nativeReader).not.toHaveBeenCalled();
  });

  it("uses the injected native reader only for native selections", async () => {
    const nativeReader = vi.fn(async (uri: string) => `from:${uri}`);
    const text = await readCsvPickerAsset(
      { uri: "file:///cache/contacts.csv" },
      "native",
      { readNativeText: nativeReader, readWebUriText: async () => "unexpected" },
    );

    expect(text).toBe("from:file:///cache/contacts.csv");
    expect(nativeReader).toHaveBeenCalledWith("file:///cache/contacts.csv");
  });
});
```


==================================================
FILE: /tests/csv-import.test.ts
FILENAME: csv-import.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";

import { buildContactImportPreview, parseCSVText } from "../lib/csv-import";

describe("CSV contact import", () => {
  it("parses quoted commas and automatically maps common contact headers", () => {
    const preview = buildContactImportPreview('Full Name,Email Address,Company,Tags\n"Ayo, Ade",ayo@example.com,"Vintage, Ltd","Priority; Import"');
    expect(preview.validRows).toBe(1);
    expect(preview.mapping.name).toBe("Full Name");
    expect(preview.rows[0]).toMatchObject({ name: "Ayo, Ade", email: "ayo@example.com", company: "Vintage, Ltd", tags: ["Priority", "Import"] });
  });

  it("marks rows without usable required values for review", () => {
    const preview = buildContactImportPreview("Name,Email\nNo Email,\n,not-an-email");
    expect(preview.validRows).toBe(0);
    expect(preview.rejectedRows).toBe(2);
    expect(parseCSVText("Name,Email\r\nAda,ada@example.com")).toHaveLength(2);
  });
});
```


==================================================
FILE: /tests/deal-analytics.test.ts
FILENAME: deal-analytics.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";

import { filterDealsByDateRange, getActivityVolumeByDay, getDealStageAnalytics } from "../lib/deal-analytics";

describe("getDealStageAnalytics", () => {
  it("calculates visible stage carry-through and closed-deal win rate from CRM deals", () => {
    const analytics = getDealStageAnalytics([
      { stage: "New Lead" }, { stage: "Contacted" }, { stage: "Contacted" }, { stage: "Qualified" },
      { stage: "Proposal Sent" }, { stage: "Won" }, { stage: "Lost" },
    ]);

    expect(analytics.stageCounts).toEqual([
      { stage: "New Lead", count: 1 }, { stage: "Contacted", count: 2 },
      { stage: "Qualified", count: 1 }, { stage: "Proposal Sent", count: 1 },
    ]);
    expect(analytics.transitions[0]).toMatchObject({ label: "New Lead → Contacted", entered: 6, progressed: 5, rate: 83 });
    expect(analytics.winRate).toBe(50);
    expect(analytics.bestTransition?.label).toBe("New Lead → Contacted");
  });

  it("returns zero rather than an invalid percentage when no qualifying deals exist", () => {
    const analytics = getDealStageAnalytics([]);
    expect(analytics.winRate).toBe(0);
    expect(analytics.transitions.every((transition) => transition.rate === 0)).toBe(true);
  });

  it("filters dated deal records and returns zero-filled activity days", () => {
    const deals = [
      { stage: "New Lead" as const, updatedAt: "2026-08-01T10:00:00.000Z" },
      { stage: "Won" as const, updatedAt: "2026-08-10T10:00:00.000Z" },
    ];
    expect(filterDealsByDateRange(deals, new Date("2026-08-09"), new Date("2026-08-11"))).toHaveLength(1);
    expect(getActivityVolumeByDay([{ createdAt: new Date("2026-08-10T09:00:00.000Z") }], new Date("2026-08-09"), new Date("2026-08-11"))).toEqual([
      { date: "2026-08-09", count: 0 },
      { date: "2026-08-10", count: 1 },
      { date: "2026-08-11", count: 0 },
    ]);
  });
});
```


==================================================
FILE: /tests/non-social-webhook-verification.test.ts
FILENAME: non-social-webhook-verification.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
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
```


==================================================
FILE: /tests/social-asset-policy.test.ts
FILENAME: social-asset-policy.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";
import { decodeSocialAssetBase64, isSupportedSocialAssetMimeType, normalizeSocialAssetFileName } from "../lib/social-asset-policy";

describe("social asset upload policy", () => {
  it("accepts supported social image and video formats but blocks executable content", () => {
    expect(isSupportedSocialAssetMimeType("image/png")).toBe(true);
    expect(isSupportedSocialAssetMimeType("video/mp4")).toBe(true);
    expect(isSupportedSocialAssetMimeType("application/x-msdownload")).toBe(false);
  });

  it("normalizes a filename to avoid unsafe storage-key characters", () => {
    expect(normalizeSocialAssetFileName("  launch / creative #1.png  ")).toBe("launch-creative-1.png");
    expect(normalizeSocialAssetFileName("   ")).toBe("social-asset");
  });

  it("decodes valid upload bytes and rejects invalid base64 payloads", () => {
    expect(decodeSocialAssetBase64("aGVsbG8=").toString("utf8")).toBe("hello");
    expect(() => decodeSocialAssetBase64("not valid %%%")).toThrow("invalid");
  });
});
```


==================================================
FILE: /tests/social-delivery-policy.test.ts
FILENAME: social-delivery-policy.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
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
```


==================================================
FILE: /tests/social-provider-event-mapper.test.ts
FILENAME: social-provider-event-mapper.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
import { describe, expect, it } from "vitest";
import { mapSocialProviderInboundEvent } from "../lib/social-provider-event-mapper";

describe("social provider event mapper", () => {
  it("normalizes a provider performance callback into deterministic CRM metric fields", () => {
    const mapped = mapSocialProviderInboundEvent("tiktok", { event: "video.metric", event_id: "evt-8", data: { impressions: 120, reach: 80, likes: 11, comments: 3, shares: 2, followers_delta: 4 } });
    expect(mapped).toMatchObject({ eventType: "video.metric", externalEventId: "evt-8", payload: { impressions: 120, reach: 80, likes: 11, comments: 3, shares: 2, followersDelta: 4 } });
  });

  it("minimizes a Meta engagement callback to the fields required by the inbox mapper", () => {
    const mapped = mapSocialProviderInboundEvent("instagram", { object: "instagram", entry: [{ changes: [{ field: "comments", value: { comment_id: "c-3", text: "Can I learn more?", from: { username: "alex" } } }] }] });
    expect(mapped).toMatchObject({ eventType: "comments", externalEventId: "c-3", payload: { authorHandle: "alex", content: "Can I learn more?" } });
  });
});
```


==================================================
FILE: /tests/social-webhook-verification.test.ts
FILENAME: social-webhook-verification.test.ts
FILE TYPE: ts
ROLE: Automated regression test
==================================================

```typescript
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
```


==================================================
FILE: /theme.config.d.ts
FILENAME: theme.config.d.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
export const themeColors: {
  primary: { light: string; dark: string };
  background: { light: string; dark: string };
  surface: { light: string; dark: string };
  foreground: { light: string; dark: string };
  muted: { light: string; dark: string };
  border: { light: string; dark: string };
  success: { light: string; dark: string };
  warning: { light: string; dark: string };
  error: { light: string; dark: string };
};

declare const themeConfig: {
  themeColors: typeof themeColors;
};

export default themeConfig;
```


==================================================
FILE: /theme.config.js
FILENAME: theme.config.js
FILE TYPE: js
ROLE: Project configuration, documentation, or supporting source file
==================================================

```javascript
/** @type {const} */
const themeColors = {
  primary: { light: '#13B8A6', dark: '#2AD3C0' },
  background: { light: '#F5F2EA', dark: '#101929' },
  surface: { light: '#FFFFFF', dark: '#18243F' },
  foreground: { light: '#18243F', dark: '#F5F2EA' },
  muted: { light: '#6E7484', dark: '#A9B1C0' },
  border: { light: '#E8E6E0', dark: '#2E3B51' },
  success: { light: '#3C9B76', dark: '#57C798' },
  warning: { light: '#D6A43A', dark: '#E9C466' },
  error: { light: '#E66A5E', dark: '#F08E85' },
};

module.exports = { themeColors };
```


==================================================
FILE: /todo.md
FILENAME: todo.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Project TODO

- [x] Define the Vintage Automations CRM mobile design and domain model
- [x] Build the command-center dashboard with CRM KPIs and overdue follow-up actions
- [x] Build Pipeline, Contacts, Tasks, and Automations tabs
- [x] Add locally interactive deal progression, reminder sending, task completion, and automation-run acknowledgement
- [x] Create a unique Vintage Automations app icon and update app branding configuration
- [x] Validate the mobile CRM behavior with automated tests and type checks
- [x] Capture a first-release project checkpoint
- [x] Design persistent CRM records for contacts, deals, tasks, activities, and follow-up approvals
- [x] Add backend data access and database migration for CRM records
- [x] Replace local CRM state with persistent query-backed records
- [x] Add deal creation and editing screens with activity timelines
- [x] Add an approval-first follow-up queue for Gmail and WhatsApp drafts
- [x] Prepare authenticated Gmail and WhatsApp integration boundaries without exposing secrets in the client
- [x] Keep provider delivery disabled until Google and Meta credentials are securely configured
- [x] Provide mobile-browser setup guidance for Google and Meta account authorization
- [ ] Recover the phone remote-control session before resuming Google OAuth setup
- [x] Defer Gmail and WhatsApp credential completion until the user has computer access
- [x] Add persistent contact creation and editing screens
- [x] Add deal-stage conversion analytics with visible pipeline metrics
- [x] Validate contact management and conversion analytics before the next checkpoint
- [x] Validate persistent CRM workflows and capture an extended-release checkpoint
- [x] Choose the always-on background execution model for deterministic schedules, retry processing, and webhook handling
- [x] Add organization workspaces, member roles, invitation records, and organization-scoped authorization
- [x] Add permission-aware audit logging for CRM and automation actions
- [x] Add CSV contact import with column mapping, preview, validation, import batches, and bulk owner/tag assignment
- [x] Add a dedicated Analytics tab with 7-day, 30-day, 90-day, and custom-period performance views
- [x] Add time-aware deal funnel, win-rate trend, and activity-volume analytics queries
- [x] Add contact activity-history search and interaction-type filters
- [x] Replace local demo automations with persistent trigger-condition-action rule management
- [x] Add automation run history, scheduled jobs, retry policy, dead-letter handling, and operator controls
- [x] Add mobile-first automation audit, queue, and failed-job views
- [x] Add multi-user collaboration screens for roles, invitations, and member visibility
- [x] Add a connector registry covering every connector in the supplied Vintage catalog
- [x] Add secure server-side connector configuration states and approval-gated action dispatch
- [ ] Add Gmail, WhatsApp, calendar, form, payment, and webhook integration adapters when provider authorization is available
- [ ] Verify third-party webhook support and signature requirements before enabling inbound provider endpoints
- [x] Test expanded CRM, automation, permission, and connector-registry flows before the next checkpoint
- [x] Diagnose and fix the reported uncaught runtime error in the mobile app
- [x] Add regression coverage and revalidate the repaired runtime flow
- [x] Define the organization-scoped social account, campaign, post, approval, engagement, and metric domain model
- [x] Add secure social publishing, queueing, audit, and performance data records with a database migration
- [x] Add role-aware social campaign, post-draft, calendar, approval, inbox, and analytics APIs
- [x] Build mobile Social command-center, content calendar, post composer, and approval-queue screens
- [x] Build mobile engagement inbox and social performance analytics views
- [x] Link deterministic social workflows to the always-on job worker while keeping external posting approval-gated
- [x] Add social network connection states and provider-safe publishing boundaries
- [x] Add deterministic tests and validate the complete Social Media Management segment before checkpointing
- [x] Add secure media assets, post attachments, reusable content templates, campaign briefs, and approval-reminder records
- [x] Add secure server-side media upload, attachment delivery, and deletion safeguards for social workspace assets
- [x] Add mobile media-library selection, asset upload, template application, campaign brief, platform preview, and approval-reminder controls
- [x] Add provider capability profiles and social account activation records without exposing OAuth credentials to the mobile app
- [x] Add approval-gated provider dispatch adapters with explicit no-credential and unsupported-operation safeguards
- [x] Verify official webhook support and signature requirements for each enabled social provider before accepting live provider events
- [x] Add signed inbound event processing for publish confirmations, comments, direct messages, mentions, and performance metrics
- [x] Add provider-fed performance ingestion, reporting freshness, and data-source disclosure in social analytics
- [x] Add deterministic tests for social media assets, provider safety, webhook verification, and reporting ingestion before checkpointing
- [x] Investigate why the configured scheduled workflow did not run and document the corrective action
- [x] Investigate the reported Error 101 login failure and restore clear mobile access to the Social Media Management section
- [x] Assess connector cover/logo presentation and document or extend AI automation readiness boundaries
- [x] Build the agency-wide AI automation assistant for natural-language workflow design, content drafting, and approval-first action proposals
- [x] Add text chat, voice capture, server-side transcription, and optional spoken AI replies to the AI Automation Assistant
- [x] Consolidate and prioritize the previously discussed next-feature roadmap for Vintage Automations CRM
- [x] Verify the newly scheduled task’s timing, instructions, and expected execution status
- [x] Correct the scheduled-task timing diagnosis against the user-provided mobile schedule display
- [x] Recommend the most suitable startup or talent opportunity path for the current Vintage Automations stage
- [x] Investigate why the scheduled Vintage CRM Updates task is overdue after its 7:00 PM run time
- [x] Locate the latest checkpointed app version and clarify whether the scheduled roadmap work produced a new build
- [x] Build the approval-first Text & Voice AI Automation Assistant with natural-language workflow proposals and content drafting
- [x] Add microphone capture, server-side transcription, editable transcripts, and optional spoken assistant replies
- [x] Add connector activation setup flows and provider-specific readiness controls without exposing credentials
- [ ] Extend approved external-action handoff for live Gmail, WhatsApp, calendar, forms, payments, and authorized social providers
- [x] Add official-style connector visual assets and connection-state presentation for the full registry
- [x] Add verified non-social webhook readiness for selected CRM, form, payment, and communication providers
- [x] Build the first Live Data & Intelligence dashboard with data-source freshness, alerts, and agency reporting foundations
- [x] Investigate and correct the reported schedule-tab display mismatch for the one-time 19 August 4:00 AM WAT Vintage CRM updates task
- [x] Convert approved AI proposals into supervised saved automation drafts that can be reviewed and enabled
- [x] Expand Intelligence with configurable client results, leads, sales, campaign performance, alerts, and agency reporting foundations
- [x] Add readiness plans for priority form, payment, calendar, CRM, and reporting connectors without exposing credentials
- [x] Rename the mobile app display name to Vintage Automations
- [x] Upgrade connector catalogue visual treatment with safe visual assets while retaining all 338 connectors
- [x] Add per-action automation modes: automatic, approval required, or excluded
- [x] Add an editable AI proposal review flow that saves the chosen per-action policies
- [x] Add workflow test mode, run inspection, and clearer queue-failure recovery foundations
- [x] Expand CRM intelligence with lead scoring, next-best actions, and at-risk record signals
- [x] Build the first client-aware Scouting and Scaling foundations from existing workspace data
- [x] Redesign the AI assistant into a compact chat-first text and voice experience with a natural composer
- [x] Remove distracting assistant input states and reduce policy copy to contextual, on-demand guidance
- [x] Clarify priority connector status states and explain authorization blockers without suggesting that unavailable connectors are broken
- [x] Remove the unwanted yellow assistant input focus border on phone and web
- [x] Show connector recommendations as actionable per-connector AI proposal guidance with readiness status
- [x] Make already-authorized connectors visible to the assistant and eligible for approved workflow handoff
- [x] Replace remote-only priority connector logos with durable local visual assets and add an explicit fallback
- [x] Improve the phone connector setup flow so users understand exactly what can be completed in-app and what requires provider authorization
- [x] Add secure direct OAuth handoff and callback validation for supported connector providers
- [x] Add phone-friendly provider authorization states, retry guidance, and protected token-storage boundaries
- [x] Validate provider OAuth flows with deterministic state and callback-security tests
- [x] Register Google Cloud OAuth credentials for Gmail and Google Calendar direct connection
- [ ] Register HubSpot OAuth credentials for direct connection
- [ ] Configure provider redirect URIs and securely save approved OAuth credentials
- [ ] Verify live Google and HubSpot connection readiness from the phone connector controls
- [x] Securely configure and validate the current Google OAuth client credentials and callback base
- [ ] Confirm HubSpot developer-portal access and create the Vintage Automations OAuth app
- [ ] Configure HubSpot contact read/write scopes and the exact Vintage Automations callback URL
- [ ] Securely save HubSpot OAuth credentials and verify the non-destructive provider token handshake
- [x] Prepare a downloadable latest-source archive and manifest, excluding secrets and generated dependencies
- [x] Inventory every text-based project file and binary asset for the complete AI-readable handoff
- [x] Generate complete multi-part Markdown code exports with exact paths and redacted secret values
- [x] Write the architecture, feature, route, integration, environment, current-state, and reconstruction sections
- [x] Generate and verify a PDF version of the complete AI-readable handoff
- [x] Verify every eligible text file is included before delivering the handoff set
```


==================================================
FILE: /tsconfig.json
FILENAME: tsconfig.json
FILE TYPE: json
ROLE: Project configuration, documentation, or supporting source file
==================================================

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "types": [
      "node",
      "nativewind/types"
    ],
    "paths": {
      "@/*": [
        "./*"
      ],
      "@shared/*": [
        "./shared/*"
      ]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts",
    "nativewind-env.d.ts"
  ],
  "exclude": [
    "node_modules",
    "dist"
  ]
}
```


==================================================
FILE: /uploaded_update_brief_notes.md
FILENAME: uploaded_update_brief_notes.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Uploaded Update Brief Notes

Source: `/home/ubuntu/upload/Untitleddocument.pdf`

## Captured requirements from pages 1-6

### 1. Automation approval model
- Replace the current always-approval behavior with an **approval setting per individual action**.
- Each action must support exactly three modes:
  - **Run automatically**
  - **Ask for approval**
  - **Do not include**
- The AI assistant should recommend the safest mode, but the user must be able to change it before saving.
- Do not add approval unless the user chooses it, except that high-risk actions must show a warning and confirmation before automatic mode is allowed.
- Internal actions such as creating tasks, updating low-risk CRM fields, or tagging contacts may run automatically.
- External actions such as email, WhatsApp, social publishing, calendar changes, and payments must obey the selected policy and only run when the connector is authorized.
- Update all related surfaces: AI proposal screen, automation editor, approval inbox, saved workflow data model, audit logs, and execution engine.
- Preserve audit history for policy selection, approval events, automatic execution, failures, and skips.

### 2. Scouting feature target state
- Turn scouting into a real **decision-making tool** for apps, opportunities, strategies, and growth ideas.
- Required capabilities:
  - Understand typed/voice problems such as bookings, cheaper tools, or lead-conversion issues.
  - Use client industry, size, budget, current tools, goals, CRM data, campaigns, and team capacity.
  - Discover relevant apps/connectors/services rather than showing generic long lists.
  - Compare price, features, mobile support, setup difficulty, privacy, support quality, compatibility, and likely value.
  - Give a clear recommended choice with explanation.
  - Show connector readiness, data movement, credentials needed, and possible automations.
  - Surface opportunity scouting from real data: missed leads, dormant contacts, weak campaigns, clients ready for upsell, weak workflows.
  - Include competitor and market scouting, value estimation, setup action plan, and continuous monitoring for better options.
  - Keep human control over adoption, payment, activation, and connection.
- Highest-priority scouting upgrades in the brief:
  1. Voice/text questions that understand client problems.
  2. Client-specific app recommendations and comparisons.
  3. Connector compatibility and setup-plan generator.
  4. Opportunity alerts from CRM, campaign, and client data.
  5. Value estimates with cost, effort, and business impact.

### 3. Scaling feature target state
- Build scaling support for agencies growing from a few clients to many clients.
- Required capabilities:
  - Multi-client management with separate workspaces, permissions, pipelines, reports, automations, and brand settings.
  - Guided client onboarding.
  - Reusable templates for pipelines, automations, approval policies, reports, social calendars, client portals, and service packages.
  - Client cloning from proven setups.
  - Capacity planning and team-scaling controls.
  - Revenue scaling metrics: MRR, retainer value, upsells, renewals, churn risk, unpaid invoices, profitability, revenue forecast.
  - Service-delivery tracking against client packages.
  - Quality control with client health scores and risk alerts.
  - White-label expansion controls: client portal, custom domain, branding, client users.
  - Operating playbooks and AI growth intelligence.
- Highest-priority scaling upgrades in the brief:
  1. Client workspace templates and one-tap client cloning.
  2. Agency dashboard for client health, workload, revenue, and renewal risk.
  3. Service-delivery tracking against retainer/package.
  4. Reusable automation, reporting, and social-content templates.
  5. AI recommendations for upsells, at-risk clients, and duplicated processes.

### 4. Intelligence and reporting target state
- Intelligence must explain what is happening, why, what to do next, and prove value to clients.
- Requested additions:
  - Client-ready branded weekly/monthly reports.
  - Scheduled report delivery by email, WhatsApp, PDF, secure portal, or link after delivery providers are configured.
  - Custom dashboards by role.
  - Drill-down from metrics into supporting records.
  - Data quality checks for duplicates, missing sources, stale deals, incomplete tasks, disconnected accounts, and unreliable data.
  - Benchmarking against previous periods, targets, similar clients, or agreed goals.
- Highest-value upgrades named in the brief:
  1. Client health score and AI “what needs attention today?” summary.
  2. Full lead-source to deal to sale to campaign-ROI tracking.
  3. Automated branded weekly/monthly client reports.
  4. Real-time alerts for missed follow-ups, weak campaign performance, workflow failures, and connector failures.
  5. Tap-through drill-down on dashboard figures.

### 5. Social media management target state
- Expand social into a full agency social command center.
- Requested capabilities:
  - Reliable live publishing with platform-specific formatting, drafts, scheduling, rescheduling, recurring posts, first-comment support, and error feedback.
  - Stronger content calendar with month/week/day views, campaigns, drag-and-drop scheduling, gaps, holidays, client events, and recommended times.
  - Better AI content creation.
  - Per-client brand voice controls.
  - Client approval links or client portal comments and change requests.
  - Richer media library.
  - More accurate platform previews.
  - Unified engagement inbox.
  - Social listening.
  - Better analytics and branded client reports.
  - Team workflow assignment and paid social connection.
  - Reliability tooling: account health, token warnings, retries, duplicate prevention, audit, recovery.
- Biggest upgrades named in the brief:
  1. Activate real publishing/reporting after secure authorization.
  2. Client-facing approval/comment flows.
  3. Unified engagement inbox and social listening.
  4. Branded client reports with lead, conversion, and ROI.
  5. Reusable client brand-voice and content-strategy profile.

### 6. AI proposals and voice input target state
- AI and voice should feel like a reliable agency assistant.
- Requested capabilities:
  - Better understanding of natural language, voice notes, follow-up questions, client context, and agency terms.
  - Better proposal previews with trigger, conditions, actions, risks, connectors, and per-action policy.
  - **Per-action automatic / approval / exclude** policy selector.
  - Editable visual workflow drafts.
  - Agency/client memory for brand voice, services, hours, target audience, tools, approvals, and past results.
  - Better voice transcription quality and voice conversation loop.
  - CRM-aware voice commands.
  - Better content quality.
  - Explainability and learning loop.
  - Strong safety and trust signals.
- Highest-value upgrades named in the brief:
  1. Visual proposal editor with per-action settings.
  2. Client and agency memory.
  3. Real CRM-aware answers and voice commands.
  4. Feedback loop from approvals/edits/rejections.
  5. High-quality fast voice conversation.

### 7. Automation engine, schedules, retries, and audit logs target state
- Make the automation runtime highly reliable, easy to control, and easy to understand.
- Requested capabilities:
  - Smarter retries by error type.
  - Clear dead-letter queue.
  - Complete audit timeline.
  - Workflow run inspector.
  - Safe test/sandbox mode.
  - Immediate alerts for failures, queue backlogs, expired connectors, and waiting high-priority approvals.
  - Performance reporting.
  - Pause/resume, disable single action, safe replay, rollback.
  - Strong client separation and policy isolation.
- Highest-priority improvements named in the brief:
  1. Visual workflow builder and test mode.
  2. Workflow run inspector and clearer failure handling.
  3. Smart retry rules and alerting.
  4. Version history, rollback, and safe replay.
  5. Automation performance reporting.

### 8. Agency workflows and approvals target state
- The approval system should balance power, control, visibility, and safety.
- Requested capabilities:
  - Visual trigger → condition → action builder with templates.
  - **Approval choice per action** instead of global forced approval.
  - Approval inbox with filters.
  - Batch approvals.
  - Escalation rules.
  - Client-specific approval policies.
  - Role-based approval permissions.
  - Workflow test mode.
  - Version history.
  - Reliability controls: logs, retries, pause/resume, duplicate prevention, connector failure warnings.
  - AI assistance for suggestions and failure explanations.
  - Results tracking showing business outcomes.

### 9. CRM, contacts, deals, tasks, and pipelines target state
- Contacts: duplicate detection, custom fields by client/industry, tags/segments, scoring, communication history, document/note attachments, and bulk updates.
- Deals: multiple customizable pipelines, forecasting, lost-reason tracking, split ownership, quotes/proposals, and next-step suggestions.
- Tasks: recurrence, templates, subtasks, team assignment, reminders, workload view, overdue escalation, and clear record links.
- Pipelines: drag-and-drop, multiple client pipelines, bottleneck alerts, expected-revenue forecasts, stage-time tracking, goals, and visual comparison.
- CRM intelligence: lead scoring, next-best-action suggestions, at-risk deals, dormant-lead reactivation, duplicate/poor-data cleanup, and pre-call/meeting summaries.
- Team work: mentions, comments, activity feeds, client-level permissions, handovers, and ownership.
- Client reporting: client-facing reports for leads, sales, tasks, pipeline value, campaign impact, and team activity.
- Speed/usability: universal search, quick add, offline-friendly capture, voice note to contact/task, fewer taps, and phone notifications.
- Highest-impact CRM upgrades:
  1. Custom fields, tags, segmentation, and duplicate management.
  2. Multiple customizable drag-and-drop pipelines with forecasting.
  3. Templates, recurring tasks, reminders, and workload management.
  4. AI lead scoring and next-best-action suggestions.
  5. Client-ready pipeline and performance reports.

### 10. Market readiness target state
- Reliability: fast performance, stable sign-in, backups, recovery, monitoring, and availability status.
- Live integrations: work in real life for key forms, calendars, payments, email, WhatsApp, CRM, analytics, and social accounts.
- Security/privacy: secure authentication, roles, protected secrets, activity logs, data separation, export/deletion controls, and clear privacy policy.
- Real-world testing: real agency workflows, phones, clients, roles, unreliable networks, connector failures, and heavy activity.
- Onboarding: a new agency can create a workspace, add client, import contacts, connect tools, and run first workflow without technical help.
- Help/support: setup guides, checklists, error explanations, documentation, and reporting path.
- Client experience: white-label branding, client access/portal, approvals, branded reports, and simple non-technical views.
- Pricing/business model: plans, limits, billing, trial/onboarding, and agency/client economics.
- Proof of value: pilots showing time saved, better follow-up, more bookings/sales, or easier reporting.
- Product focus: a clear problem, audience, differentiation, and reason to choose the product.
- Recommended market-readiness path: finish core workflows/priority connectors; run small pilots; fix onboarding/reliability/reporting findings; add pricing/support/legal/privacy/white-label experience; expand once core is proven.
```
