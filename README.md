# Vintage Automations

**A CRM and supervised automation workspace for managing customer relationships, sales pipelines, team tasks, social content, and connected business workflows.**

Vintage Automations brings day-to-day client operations into one workspace: track leads and deals, manage contacts and follow-ups, review performance, coordinate social campaigns, connect external services, and create automation workflows with approval controls.

> **Project status:** This repository currently contains a recovered source tree. It is not yet a verified production release. See [Technical Audit](./TECHNICAL_AUDIT.md) for recovery limitations, known risks, and validation status.

## Product capabilities

The application source includes the following workspaces and capabilities:

- **Home / Command Centre** — overview of CRM activity, pipeline, follow-ups, performance indicators, and shortcuts.
- **Pipeline** — manage deals through sales stages, from new lead to won or lost.
- **Contacts** — maintain contact and company records, tags, summaries, and next actions.
- **Tasks** — organise work and follow-ups.
- **Analytics** — review pipeline and deal performance.
- **Automations** — define event- or schedule-driven rules, preview actions, and use approval policies.
- **AI Assistant** — turn natural-language requests into reviewable automation proposals and drafts.
- **Social workspace** — organise campaigns, content, media assets, scheduled posts, approvals, and reporting data.
- **Connectors and webhooks** — configure supported integrations and receive authenticated external events.
- **Team workspace** — organisation and member-oriented CRM functionality.

The application is designed around supervised automation: proposals and actions can be reviewed, approved, or excluded rather than treating every AI suggestion as permission to execute.

### Integration availability

A connector appearing in the catalogue does **not** mean it is ready for live use. Provider support depends on credentials, OAuth registration, webhook configuration, permissions, and provider-specific implementation. The direct OAuth callback implementation currently supports Gmail, Google Calendar, and HubSpot. Configure and test each integration in a staging environment before relying on it.

## Technology

| Layer | Technology |
|---|---|
| Mobile and web client | Expo SDK 54, React Native 0.81, React 19 |
| Navigation | Expo Router 6 |
| API | Express 4, tRPC 11 |
| Data access | Drizzle ORM |
| Database driver | MySQL2 |
| Validation | Zod |
| Client data/cache | TanStack Query |
| Styling | NativeWind |
| Tests | Vitest |
| Language | TypeScript |

## Repository structure

```text
app/             Expo Router screens and navigation
components/      Shared UI components
hooks/           Reusable React hooks
lib/             Client utilities, API helpers, CRM and automation logic
server/          Express/tRPC API, database operations, OAuth and workers
shared/          Types and constants shared by client and server
drizzle/         Database schema and migrations
tests/           Automated test suites
scripts/         Development and environment helper scripts
assets/          Application images and other static assets
```

## Requirements

- Node.js 22
- pnpm 9 (the repository specifies pnpm 9.12.0)
- A MySQL-compatible database
- Environment configuration for the platform services and integrations you intend to use

Check your installed versions:

```bash
node --version
pnpm --version
```

## Getting started

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/hoteposetonyon/Vintage-Automations-CRM-.git
   cd Vintage-Automations-CRM-
   ```

2. Install the locked dependencies:

   ```bash
   pnpm install --frozen-lockfile
   ```

3. Configure the environment variables required by your deployment (see below). Do not commit real credentials.

4. Ensure the database is available and configured before running database-backed CRM features.

5. Start the development server and Expo web client:

   ```bash
   pnpm dev
   ```

The development command starts the API server and the Expo web client together. The API's default preferred port is `3000`; the Expo web client uses `8081` by default.

### Useful commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start API and Expo web development processes |
| `pnpm dev:server` | Start the API server in watch mode |
| `pnpm dev:metro` | Start the Expo web client |
| `pnpm check` | Run TypeScript type checking |
| `pnpm test` | Run the Vitest suite |
| `pnpm lint` | Run Expo ESLint |
| `pnpm build` | Bundle the server into `dist/` |
| `pnpm start` | Start the production server bundle |
| `pnpm db:push` | Generate and apply Drizzle migrations |
| `pnpm android` | Start Expo for Android |
| `pnpm ios` | Start Expo for iOS |
| `pnpm format` | Format files with Prettier |

Run checks before proposing or merging changes:

```bash
pnpm check
pnpm test
pnpm lint
pnpm build
```

## Environment configuration

The server reads configuration from environment variables. Supply values through your local untracked environment file or deployment secret manager.

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime mode |
| `PORT` | Preferred API server port (defaults to `3000`) |
| `DATABASE_URL` | MySQL-compatible database connection |
| `COOKIE_SECRET` | Session cookie signing secret |
| `VITE_APP_ID` | Application identifier used by the runtime |
| `OAUTH_SERVER_URL` | Platform OAuth server URL |
| `OWNER_OPEN_ID` | Configured owner identity |
| `BUILT_IN_FORGE_API_URL` | Platform API endpoint used by built-in services |
| `BUILT_IN_FORGE_API_KEY` | Platform API credential |
| `GOOGLE_OAUTH_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Google OAuth client secret |
| `HUBSPOT_CLIENT_ID` | HubSpot OAuth client ID |
| `HUBSPOT_CLIENT_SECRET` | HubSpot OAuth client secret |
| `CONNECTOR_OAUTH_REDIRECT_BASE_URL` | Public base URL used for connector OAuth callbacks |
| `META_WEBHOOK_APP_SECRET` | Meta webhook signature secret |
| `META_WEBHOOK_VERIFY_TOKEN` | Meta webhook verification token |
| `LINKEDIN_CLIENT_SECRET` | LinkedIn provider secret |
| `TIKTOK_CLIENT_SECRET` | TikTok provider secret |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `TYPEFORM_WEBHOOK_SECRET` | Typeform webhook signing secret |

Not every variable is needed for every local workflow. Configure only the services you are enabling, and use separate credentials for development, staging, and production. Never paste secrets into source files, issues, logs, or commits.

## API and background processing

- The Express server exposes a health endpoint at `GET /api/health`.
- tRPC procedures are mounted under `/api/trpc`.
- Connector OAuth callbacks are handled under `/api/connectors/oauth/:catalogKey/callback`.
- Inbound CRM webhooks are handled under `/api/crm/webhooks/:endpointKey`.
- The application starts an in-process automation worker that sweeps scheduled automation, social-post schedules, reminders, reporting freshness, and queued jobs.

The current worker is process-local. Do not assume that multiple server replicas are safe to run concurrently until database-backed job claiming and multi-worker behaviour have been verified.

## Security and operational notes

- Use HTTPS for deployed environments.
- Restrict credentialed CORS to explicit trusted origins.
- Do not log cookies, authorization headers, OAuth codes, session tokens, or provider secrets.
- Keep webhook secrets private and verify provider signatures against the raw request body.
- Apply database migrations deliberately; back up persistent data before schema changes.
- Test tenant and organisation isolation before exposing the service to real customer data.
- Keep automation actions approval-gated until the relevant connector and action have been tested end to end.

Known issues and outstanding recovery work are tracked in [TECHNICAL_AUDIT.md](./TECHNICAL_AUDIT.md).

## Current recovery status

This repository was reconstructed from six source-package exports.

- 181 inventoried text/configuration files were restored to their original paths.
- Ten raster image assets were listed in the source manifest but were not included in the text exports. Restore those original binary assets before Expo config, web export, or native builds.
- Some credential-adjacent expressions were redacted in the source export. Obvious code expressions and types were reconstructed where their intended form was unambiguous; actual secrets were not reconstructed.
- No production secrets or `.env` file are included.
- TypeScript, tests, lint, build, browser, and device validation have not yet been successfully executed against this recovered tree.

The recovered work is on the `recovery/reconstruct-source-tree` branch and has not been merged into the repository's default branch.

## Contributing

1. Create a focused branch for your change.
2. Keep credentials and customer data out of commits.
3. Add or update tests for behaviour changes.
4. Run `pnpm check`, `pnpm test`, `pnpm lint`, and `pnpm build`.
5. Describe what changed, how it was tested, and any configuration required in your pull request.

## Support and project information

For bugs or feature requests, open an issue in this GitHub repository and include reproduction steps, expected behaviour, actual behaviour, and relevant redacted logs.

---

**Vintage Automations** — CRM, client operations, and supervised workflow automation.
