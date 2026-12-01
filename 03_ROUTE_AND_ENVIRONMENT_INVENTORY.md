# Route, API, and Environment Inventory

## Mobile routes

| Route path | Source file |
|---|---|
| `/_layout` | `app/(tabs)/_layout.tsx` |
| `/analytics` | `app/(tabs)/analytics.tsx` |
| `/automations` | `app/(tabs)/automations.tsx` |
| `/connectors` | `app/(tabs)/connectors.tsx` |
| `/contacts` | `app/(tabs)/contacts.tsx` |
| `/` | `app/(tabs)/index.tsx` |
| `/intelligence` | `app/(tabs)/intelligence.tsx` |
| `/pipeline` | `app/(tabs)/pipeline.tsx` |
| `/scouting` | `app/(tabs)/scouting.tsx` |
| `/social` | `app/(tabs)/social.tsx` |
| `/tasks` | `app/(tabs)/tasks.tsx` |
| `/team` | `app/(tabs)/team.tsx` |
| `/_layout` | `app/_layout.tsx` |
| `/assistant` | `app/assistant/index.tsx` |
| `/automation/new` | `app/automation/new.tsx` |
| `/contact/[id]` | `app/contact/[id].tsx` |
| `/contact/new` | `app/contact/new.tsx` |
| `/contacts/import` | `app/contacts/import.tsx` |
| `/deal/[id]` | `app/deal/[id].tsx` |
| `/deal/new` | `app/deal/new.tsx` |
| `/dev/theme-lab` | `app/dev/theme-lab.tsx` |
| `/follow-ups` | `app/follow-ups.tsx` |
| `/oauth/callback` | `app/oauth/callback.tsx` |
| `/social/accounts` | `app/social/accounts.tsx` |
| `/social/analytics` | `app/social/analytics.tsx` |
| `/social/assets` | `app/social/assets.tsx` |
| `/social/calendar` | `app/social/calendar.tsx` |
| `/social/content` | `app/social/content.tsx` |
| `/social/inbox` | `app/social/inbox.tsx` |
| `/social/new` | `app/social/new.tsx` |
| `/team/accept` | `app/team/accept.tsx` |

## Direct server HTTP route files

| File | Responsibility |
|---|---|
| `server/_core/index.ts` | Protected server-side API, integration, automation, or core runtime module |
| `server/connector-oauth-routes.ts` | Protected server-side API, integration, automation, or core runtime module |
| `server/routers.ts` | Protected server-side API, integration, automation, or core runtime module |

## Referenced environment variables

| Variable | Referenced by | Purpose / setup status |
|---|---|---|
| `BUILT_IN_FORGE_API_URL` | `server/_core/env.ts` | See source references; supply securely when required. |
| `CONNECTOR_OAUTH_REDIRECT_BASE_URL` | `server/_core/env.ts` | Public HTTPS base used to form provider callback URLs. |
| `DATABASE_URL` | `drizzle.config.ts`, `server/_core/env.ts`, `server/db.ts` | See source references; supply securely when required. |
| `EXPO_OS` | `components/external-link.tsx`, `components/haptic-tab.tsx` | See source references; supply securely when required. |
| `EXPO_PACKAGER_PROXY_URL` | `server/_core/oauth.ts` | See source references; supply securely when required. |
| `EXPO_PUBLIC_API_BASE_URL` | `constants/oauth.ts` | See source references; supply securely when required. |
| `EXPO_PUBLIC_APP_ID` | `constants/oauth.ts` | See source references; supply securely when required. |
| `EXPO_PUBLIC_OAUTH_PORTAL_URL` | `constants/oauth.ts` | See source references; supply securely when required. |
| `EXPO_PUBLIC_OAUTH_SERVER_URL` | `constants/oauth.ts` | See source references; supply securely when required. |
| `EXPO_PUBLIC_OWNER_NAME` | `constants/oauth.ts` | See source references; supply securely when required. |
| `EXPO_PUBLIC_OWNER_OPEN_ID` | `constants/oauth.ts` | See source references; supply securely when required. |
| `EXPO_WEB_PREVIEW_URL` | `server/_core/oauth.ts` | See source references; supply securely when required. |
| `GOOGLE_OAUTH_CLIENT_ID` | `server/_core/env.ts`, `tests/connector-oauth.test.ts` | Server-only Google OAuth client identifier. |
| `GOOGLE_OAUTH_CLIENT_SECRET` | `tests/connector-oauth.test.ts` | Server-only Google OAuth secret; never place in client code. |
| `HUBSPOT_CLIENT_ID` | `server/_core/env.ts` | See source references; supply securely when required. |
| `NODE_ENV` | `server/_core/env.ts` | See source references; supply securely when required. |
| `OAUTH_SERVER_URL` | `server/_core/env.ts` | See source references; supply securely when required. |
| `OWNER_OPEN_ID` | `server/_core/env.ts` | See source references; supply securely when required. |
| `PORT` | `server/_core/index.ts` | See source references; supply securely when required. |
| `VITE_APP_ID` | `server/_core/env.ts` | See source references; supply securely when required. |
