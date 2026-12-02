# Vintage Automations CRM — Technical Audit

**Audit scope:** recovered source tree on `recovery/reconstruct-source-tree`  
**Date:** 2026-12-01  
**Method:** source inspection and reconstruction-integrity checks. This is not a claim of successful runtime execution.

## Recovery results

| Check | Result |
|---|---|
| Inventoried text/config files | 181 |
| Files parsed from six source parts | 181 |
| Duplicate paths | 0 |
| Paths restored | 181 |
| Credential-redaction placeholders remaining | 0 |
| JSON parse checks (`package.json`, `tsconfig.json`, Expo config source file not JSON, Drizzle journal, project config) | JSON manifests passed |
| Raster assets recovered | 0 of 10 |
| Dependencies installed | No |
| TypeScript check | Not run |
| Vitest suite | Not run |
| ESLint | Not run |
| Production build | Not run |
| HTTP/server/browser/device smoke tests | Not run |

The source package's own file inventory is the basis for the 181-file count. The raster files are referenced by `app.config.ts` and are required for Expo config/build operations. They must be restored from the original binary archive.

## Findings

### Critical — credential material is written to application logs

`lib/_core/api.ts` logs the full response-header map and the `Set-Cookie` response header. It also logs the first 50 characters of the mobile session token after OAuth exchange in the source export's original logging block.

**Risk:** session cookies or bearer-token fragments may enter hosted logs, diagnostics, or crash reporting.  
**Remediation:** remove response-header dumps, Set-Cookie logging, token-prefix logging, and OAuth code/state logging. Log only booleans and request correlation IDs. Rotate any credentials that may already have entered shared logs.

### High — permissive credentialed CORS

`server/_core/index.ts` reflects any request `Origin` into `Access-Control-Allow-Origin` while also returning `Access-Control-Allow-Credentials: true`.

**Risk:** any origin can receive credentialed cross-origin responses when the browser's cookie policy permits it.  
**Remediation:** use a strict allowlist from deployment configuration, reject unknown origins, emit `Vary: Origin`, and test preflight and credentialed requests from allowed and disallowed origins.

### High — worker starts in every server process

`server/_core/index.ts` starts `startAutomationWorker()` after each server instance listens. The worker uses only process-local `workerBusy` state and a 30-second timer.

**Risk:** multiple server replicas can sweep the same schedules/jobs concurrently. The in-process boolean is not a distributed lock. Some updates are conditional, but the full queue claim/dispatch path needs concurrency testing.  
**Remediation:** move the worker to a dedicated process or use database-backed atomic job claims/leases with bounded retries and idempotency keys. Verify two workers cannot execute the same external action.

### High — source package is not independently runnable yet

Ten raster assets are absent from the source package parts. Expo config references icon, adaptive icon, and favicon files under `assets/images/`.

**Risk:** Expo config resolution, web export, and native packaging can fail before the application starts.  
**Remediation:** restore the original ten assets from the asset archive and compare sizes/checksums against `02_ASSET_MANIFEST.md`.

### Medium — schedule parser accepts unsupported cron as hourly

`lib/automation-rule-engine.ts` supports a few simple expressions and returns the next hour for any unrecognized expression. It does not validate full cron syntax.

**Risk:** a user-supplied unsupported schedule can silently run at the wrong interval.  
**Remediation:** validate against an explicit supported grammar and reject unsupported expressions instead of falling back.

### Medium — runtime dependencies and platform services are external prerequisites

The project requires Node 22, pnpm 9+, a MySQL-compatible database, and configured OAuth/LLM/storage/transcription services. The source package does not include a complete environment file or secrets. The README describes Manus platform integrations that may not be available in a generic hosting environment.

**Risk:** installing dependencies alone will not establish authentication, persistence, or AI services.  
**Remediation:** document each required variable, provide a non-secret `.env.example`, and implement explicit adapters for any platform service not available in the target environment.

### Medium — provider catalogue breadth exceeds live OAuth support

The direct OAuth implementation in `server/connector-oauth.ts` and `server/connector-oauth-routes.ts` supports Gmail, Google Calendar, and HubSpot. A large connector catalogue is not proof that every listed provider can authenticate or execute live actions.

**Risk:** UI readiness may be mistaken for a production integration.  
**Remediation:** expose distinct states for catalogued, configured, authorized, tested, and action-capable integrations; add provider-specific contract tests before marking a connector live.

## Reconstructed code notes

The source export replaced some type and code expressions with `[REDACTED_CREDENTIAL]`. The reconstruction restored only obvious forms (for example, token presence checks, environment-variable reads, interface primitive types, and Drizzle varchar declarations). These edits were made to remove export placeholders, not to invent real secret values. The resulting files still require a full TypeScript build and test run.

## Validation status and next gates

No runtime validation is claimed. The current execution environment could not fetch the GitHub archive or install packages from the network, and the repository does not have an available GitHub Actions run/dispatch tool in this session. Therefore `pnpm check`, `pnpm test`, `pnpm lint`, `pnpm build`, server health checks, browser tests, and physical-device tests remain **unverified**.

Run the following in a network-enabled clone after restoring assets and configuring secrets:

```bash
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm lint
pnpm build
```

Then start the application with a test database and non-production provider credentials. Verify `GET /api/health`, sign-in/session handling, tenant isolation, CRUD flows, automation preview/approval/queue execution, webhook signature rejection/acceptance, OAuth state replay rejection, and browser/mobile navigation. Test multi-instance queue execution before enabling horizontal scaling.

## Recommendation

Keep this recovery branch unmerged until the missing assets are restored, TypeScript/tests/lint/build pass, the CORS and logging issues are fixed, and a real staging deployment passes end-to-end tests.
