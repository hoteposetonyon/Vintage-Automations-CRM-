# Vintage Automations CRM — Technical Architecture and Current Development State

## Purpose of this handoff

This document accompanies the complete, file-by-file code export. It distinguishes code that is present today from provider work, product work, and credentials that remain incomplete. Another AI should read this document and then the code parts in numeric order before making changes.

## Application architecture

Vintage Automations is a **mobile-first React Native/Expo application** with a protected Node/Express backend. Expo Router supplies the mobile route structure. The mobile client uses React, React Native, NativeWind, TanStack Query, tRPC, AsyncStorage fallback state, Expo Audio, Expo Speech, and Expo Web Browser. The server uses Express, tRPC, Zod validation, Drizzle ORM, MySQL-compatible persistence, built-in OAuth/session helpers, object storage, an LLM boundary, and a server-only voice transcription boundary.

| Layer | Implementation | Primary locations |
|---|---|---|
| Mobile interface | Expo SDK 54, React Native 0.81, Expo Router 6, NativeWind | `app/`, `components/`, `hooks/`, `lib/` |
| API boundary | Express plus protected tRPC procedures | `server/_core/index.ts`, `server/routers.ts`, `lib/trpc.ts` |
| Authentication | Manus OAuth session context and protected procedures | `server/_core/oauth.ts`, `server/_core/trpc.ts`, `hooks/use-auth.ts` |
| Database | Drizzle with MySQL schema and migrations | `drizzle/schema.ts`, `drizzle/*.sql`, `server/db.ts` |
| AI and voice | Server-only LLM proposal generation and audio transcription | `server/ai-automation.ts`, `server/_core/llm.ts`, `server/_core/voiceTranscription.ts` |
| Provider integration boundary | Connector registry, OAuth states, encrypted token vault, webhooks | `server/connector-oauth.ts`, `server/connector-oauth-routes.ts`, `server/db.ts` |

The mobile app never receives provider client secrets, OAuth refresh tokens, database credentials, or LLM credentials. It calls tRPC procedures through `hooks/use-persistent-crm.ts`; server procedures resolve the authenticated user and organization before invoking the database layer.

## Frontend and navigation

The main phone navigation is in `app/(tabs)/_layout.tsx`. The command center starts at `app/(tabs)/index.tsx`; additional tab routes include Pipeline, Contacts, Analytics, Tasks, Automations, Social, Intelligence, and Scouting. Non-tab flows cover contacts, deals, social detail screens, manual automation editing, follow-ups, the AI assistant, OAuth callback routing, and team invitation acceptance.

The AI assistant at `app/assistant/index.tsx` is a chat-style screen. It records voice on hold, uploads audio to the server for transcription, allows an editable transcript, creates a proposal, exposes connector recommendations in the proposal, and keeps action-policy controls inside each proposal rather than in the message composer. The connector catalogue at `app/(tabs)/connectors.tsx` shows 338 catalogue records, connection readiness, official-style priority provider marks, setup guidance, and Google/HubSpot OAuth handoff states.

## Backend and API model

The tRPC router in `server/routers.ts` is the main typed API surface. All CRM, assistant, connector, intelligence, scouting, scaling, social, and team operations require the CRM-protected context. Public procedures are deliberately restricted to items such as session inspection and logout.

| API area | Implemented capability | Source |
|---|---|---|
| `auth` | Session inspection and logout | `server/routers.ts` |
| `assistant` | Workflow proposal generation, proposal review, draft creation, secure voice transcription | `server/routers.ts`, `server/ai-automation.ts` |
| `connectors` | Registry readiness summary | `server/routers.ts`, `server/db.ts` |
| `intelligence` | CRM, social, source freshness, automation, alert, and agency report overview | `server/routers.ts` |
| `scouting` | Client-context recommendations and connector readiness plans | `server/routers.ts` |
| `scaling` | Client, workload, health, and reusable-playbook readiness indicators | `server/routers.ts` |
| `crm` | Contacts, deals, tasks, follow-ups, teams, automation rules, jobs, CSV import, analytics, activity search, connector setup, webhooks, and social data operations | `server/routers.ts`, `server/db.ts` |
| Direct HTTP routes | OAuth callbacks and signed inbound provider webhook routing | `server/connector-oauth-routes.ts`, `server/_core/index.ts` |

`03_ROUTE_AND_ENVIRONMENT_INVENTORY.md` gives the route-file inventory and the exact environment-variable names detected from source. The complete tRPC shape and validation schemas are preserved in the code parts.

## Database architecture

The database schema is defined in `drizzle/schema.ts` and is fully included in the code export. It uses integer primary keys, organization scoping, timestamps, indexed operational queries, enum-backed statuses, and text JSON payload fields where flexible workflow details are needed. Foreign-key-like IDs are modeled in the application schema; verify deployed database constraints when migrating to another platform.

| Domain | Key tables |
|---|---|
| Identity and collaboration | `users`, `crmOrganizations`, `crmOrgMembers`, `crmOrgInvitations` |
| Core CRM | `crmContacts`, `crmDeals`, `crmTasks`, `crmActivities`, `crmFollowUps`, `crmImportBatches` |
| Automation operations | `crmAutomationRules`, `crmAIProposals`, `crmAutomationRuns`, `crmAutomationJobs`, `crmJobQueue`, `crmDeadLetterQueue`, `crmAuditLogs` |
| Connectors and webhooks | `crmConnectorInstallations`, `crmConnectorOAuthStates`, `crmConnectorCredentialVault`, `crmWebhookEndpoints` |
| Social operations | `crmSocialAccounts`, `crmSocialCampaigns`, `crmSocialPosts`, `crmSocialPostApprovals`, `crmSocialEngagements`, `crmSocialMetrics`, `crmSocialMediaAssets`, `crmSocialPostAssets`, `crmSocialContentTemplates`, `crmSocialCampaignBriefs`, `crmSocialApprovalReminders`, `crmSocialProviderEvents`, `crmSocialReportingSyncs` |

### Security-specific data handling

OAuth state values are not stored raw: `crmConnectorOAuthStates` stores a hash, expiry, and consumption time. Provider token payloads belong in `crmConnectorCredentialVault`, which stores encrypted payload metadata, initialization vector, authentication tag, scopes, and expiry. Connector installation rows intentionally contain status and setup metadata only. Webhook endpoint rows retain one-way secret hashes rather than raw provider shared secrets.

## Current feature status

### Currently implemented

| Feature area | Current implementation | Key files |
|---|---|---|
| CRM command center | Dashboard, contacts, deal pipeline, tasks, contact/deal updates, follow-up drafts, activities, CSV import, analytics, activity search | `app/(tabs)/*`, `app/contact/*`, `app/deal/*`, `server/db.ts` |
| Team and access | Organizations, owner/admin/member/viewer roles, invitations, audit records | `app/(tabs)/team.tsx`, `app/team/accept.tsx`, `server/routers.ts`, `drizzle/schema.ts` |
| Automation engine | Trigger-condition-action rule drafts, policy modes, preview/test flow, schedules, queue state, retries, dead letters, audit operations | `app/(tabs)/automations.tsx`, `app/automation/new.tsx`, `server/db.ts` |
| AI assistant | Text and hold-to-record voice input, secure server transcription, editable transcript, LLM/fallback workflow proposals, connector recommendations, action-by-action policies, approval-to-draft conversion, spoken summaries | `app/assistant/index.tsx`, `server/ai-automation.ts`, `server/routers.ts` |
| Connector catalogue | 338 registry entries, search/category display, bundled priority marks, neutral readiness states, setup guidance | `app/(tabs)/connectors.tsx`, `lib/connector-branding.ts`, `lib/connector-catalog.ts` |
| Google direct OAuth boundary | Start/callback routes, one-time state, encrypted vault boundary, Google credential readiness, Gmail and Calendar connection controls | `server/connector-oauth.ts`, `server/connector-oauth-routes.ts`, `server/db.ts` |
| Webhooks | Protected endpoint records and signature-verification helpers for selected providers | `server/_core/index.ts`, `lib/non-social-webhook-verification.ts`, `lib/social-webhook-verification.ts` |
| Social management | Accounts, campaigns, content drafts, calendar, approvals, media assets, templates, briefs, engagement inbox, reporting freshness, provider event ingestion | `app/social/*`, `app/(tabs)/social.tsx`, `server/db.ts` |
| Intelligence, scouting, scaling | Live-data status view, client/deal/social metrics, alerts, next-best-action signals, connector recommendations, scale readiness | `app/(tabs)/intelligence.tsx`, `app/(tabs)/scouting.tsx`, `server/routers.ts` |

### Partially implemented or deliberately gated

| Area | Current boundary |
|---|---|
| Gmail and Google Calendar | OAuth client is configured server-side and the connection UI exists. A real user authorization from the phone still needs to be performed and verified. External send/calendar effects remain subject to workflow policy and provider readiness. |
| HubSpot | The connector and OAuth code path exist, but a modern HubSpot developer-platform OAuth project, client credentials, redirect configuration, and provider handshake have not been completed. |
| WhatsApp Business | Catalogue, setup guidance, webhook verification boundary, approval workflows, and sender readiness model exist. Meta Business/Embedded Signup credentials and authorization remain incomplete. |
| Social publishing | Data model, approval queues, dispatch handoff, event handling, and reporting status exist. Actual provider publishing is disabled until secure platform authorization and verified dispatch adapters are live. |
| Forms, payments, calendar, CRM, reporting providers | Registry records, activation plans, webhook/readiness boundaries, and AI recommendations exist. Each provider still needs a production credential/configuration path before live actions. |
| Live intelligence | Dashboard aggregates existing CRM/social/connector/workflow data. Broader external ingestion, scheduled report delivery, custom thresholds, and data-quality controls remain incomplete. |

### Planned or not yet implemented

The following were discussed product goals but are not complete production functionality in the current source: a visual branching workflow builder with version rollback; client-specific scheduled reporting templates; broad live provider dispatch adapters; durable cross-client AI memory and feedback learning; complete App Scout market/competitor/value research; full production onboarding, billing, support, and white-label client portal; Phone AI/Personal Assistant; and a publicly verified, marketplace-ready HubSpot integration.

## External services and integrations

| Service or capability | Purpose in source | Authentication/configuration status |
|---|---|---|
| Manus OAuth | User session and protected server context | Built-in platform integration |
| MySQL-compatible database | Persistent CRM, automation, social, connector, and audit data | Deployment environment required |
| Managed storage | Voice recordings and social media assets | Server storage boundary present |
| Built-in LLM | Server-side workflow proposal generation | Server-only wrapper; no client key |
| Built-in transcription | Server-side voice-to-text | Server-only wrapper; no client key |
| Google OAuth | Gmail and Google Calendar authorization | Server credentials configured; user authorization still required |
| HubSpot OAuth | Contact read/write connection | Code path present; provider app setup pending |
| Meta/WhatsApp and social providers | Webhook/signature, account, and dispatch readiness | Provider authorization and production adapters pending |
| Stripe, Typeform, Tally and other catalogue providers | Readiness, activation plans, and selected inbound verification | Provider configuration pending |

## Current development state

The latest code export is based on the `d89d8b62` checkpoint, with documentation-only handoff files added afterward. Prior validated application work reported TypeScript success, Expo lint success, and 39 passing deterministic tests after Google OAuth readiness configuration. The running development log may report an unauthenticated `/api/auth/me` request; this is expected when the preview session has no valid login cookie and is not a source compilation failure.

The outstanding immediate development work is to finish the HubSpot modern developer-platform OAuth app from a laptop, store its credentials through the secure project mechanism, and complete a real phone authorization test for Gmail/Calendar. Before public deployment, replace temporary development callback/domain values with a permanent HTTPS domain, create policy/support pages, configure provider review requirements, and conduct end-to-end provider dispatch tests.

## AI handoff and reconstruction instructions

1. Read `00_MASTER_INDEX.md`, this document, the route/environment inventory, and all six code parts in numeric order.
2. Reconstruct the project using the exact file paths and code blocks. Preserve the Expo Router, Express/tRPC, Drizzle, and server-only provider boundary architecture.
3. Restore binary assets from the accompanying source ZIP using `02_ASSET_MANIFEST.md`; do not manufacture substitutes unless an asset is unavailable.
4. Run `pnpm install`, then configure required infrastructure and secrets securely. Never invent credential values.
5. Run `pnpm check`, `pnpm test`, and `pnpm lint` before making functional changes.
6. Treat provider connections as unavailable until a real authorization succeeds. Do not bypass approval, encryption, signature verification, token storage, or user/organization authorization checks.
7. Distinguish code that currently exists from product ideas listed as planned. Continue from this source rather than replacing working flows with a new architecture without a specific technical reason.
8. If a new environment does not supply Manus platform services, replace each platform-specific backend integration explicitly and keep its credentials server-side.
