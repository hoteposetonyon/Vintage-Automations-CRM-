# Vintage Automations CRM

Expo SDK 54 / React Native web client with an Express + tRPC API and MySQL/Drizzle persistence.

## Deployment architecture

- **Netlify:** static Expo web client, built into `web-dist/`.
- **Node host:** Express/tRPC API and the automation worker, built into `dist/index.js`.
- **Database:** MySQL-compatible database configured through the server-only `DATABASE_URL`.

Netlify does not run the Express server or its 30-second automation worker. Deploy the Node API as a persistent service separately, then set `EXPO_PUBLIC_API_BASE_URL` in Netlify to its HTTPS origin. Set `CORS_ALLOWED_ORIGINS` on the API to the exact Netlify site origin(s), comma-separated. Never place server secrets in `EXPO_PUBLIC_*` variables.

## Build and validation

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm lint
pnpm run build
pnpm run build:web
```

The server build writes `dist/index.js`; the Expo web build writes `web-dist/`. These outputs are deliberately separate.

## Security and operations

- CORS uses an explicit origin allowlist. Configure `CORS_ALLOWED_ORIGINS` before production browser use.
- Rotate all credentials exposed in the original source archive. Do not reuse them.
- The automation worker currently uses a process-local lock. Until a database/Redis distributed lock is implemented, run exactly one API/worker instance. Horizontal scaling is not safe for the worker yet.
- Configure provider OAuth credentials and webhook secrets only after registering the application with each provider.
- Do not log authorization headers, cookies, access tokens, webhook secrets, or raw provider error bodies.

## Known reconstruction blocker

The source handoff lists 10 PNG files under `assets/images/`, but their binary contents are absent from all six text exports and the PDF. Restore the originals from the originating project archive before considering the app production-ready.
