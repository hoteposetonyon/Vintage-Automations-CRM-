# Vintage Automations CRM — Complete AI Handoff

This handoff is an exact, file-by-file export of every eligible text-based file in the current project. Files are split into numbered parts solely to keep them practical for AI upload and review. No code is replaced with ellipses. Recognizable credential values are redacted, and visual/binary assets are represented in the asset manifest.

## Export rules

| Category | Treatment |
|---|---|
| Text source and configuration | Included in full, exact path retained |
| `.project-config.json` | Included with credential-like values redacted |
| Text-based SVG artwork | Included in full source code parts |
| Raster images, fonts, media and PDFs | Listed in `02_ASSET_MANIFEST.md`, not dumped as code |
| Dependencies, build output, cache, logs and version-control files | Excluded because they are generated or private |

## File counts

- Included text/config files: **181**
- Asset files: **10**
- Other non-text files: **0**

## Exact project tree

- `.gitignore`
- `.gitkeep`
- `.npmrc`
- `.project-config.json`
- `.watchmanconfig`
- `SOURCE_PACKAGE_README.md`
- `app.config.ts`
- `app/(tabs)/_layout.tsx`
- `app/(tabs)/analytics.tsx`
- `app/(tabs)/automations.tsx`
- `app/(tabs)/connectors.tsx`
- `app/(tabs)/contacts.tsx`
- `app/(tabs)/index.tsx`
- `app/(tabs)/intelligence.tsx`
- `app/(tabs)/pipeline.tsx`
- `app/(tabs)/scouting.tsx`
- `app/(tabs)/social.tsx`
- `app/(tabs)/tasks.tsx`
- `app/(tabs)/team.tsx`
- `app/_layout.tsx`
- `app/assistant/index.tsx`
- `app/automation/new.tsx`
- `app/contact/[id].tsx`
- `app/contact/new.tsx`
- `app/contacts/import.tsx`
- `app/deal/[id].tsx`
- `app/deal/new.tsx`
- `app/dev/theme-lab.tsx`
- `app/follow-ups.tsx`
- `app/oauth/callback.tsx`
- `app/social/accounts.tsx`
- `app/social/analytics.tsx`
- `app/social/assets.tsx`
- `app/social/calendar.tsx`
- `app/social/content.tsx`
- `app/social/inbox.tsx`
- `app/social/new.tsx`
- `app/team/accept.tsx`
- `assets/connector-icons/calendly.svg`
- `assets/connector-icons/gmail.svg`
- `assets/connector-icons/googlecalendar.svg`
- `assets/connector-icons/hubspot.svg`
- `assets/connector-icons/stripe.svg`
- `assets/connector-icons/typeform.svg`
- `assets/connector-icons/whatsapp.svg`
- `assets/images/android-icon-background.png`
- `assets/images/android-icon-foreground.png`
- `assets/images/android-icon-monochrome.png`
- `assets/images/favicon.png`
- `assets/images/icon.png`
- `assets/images/partial-react-logo.png`
- `assets/images/react-logo.png`
- `assets/images/react-logo@2x.png`
- `assets/images/react-logo@3x.png`
- `assets/images/splash-icon.png`
- `babel.config.js`
- `components/crm-ui.tsx`
- `components/external-link.tsx`
- `components/haptic-tab.tsx`
- `components/hello-wave.tsx`
- `components/parallax-scroll-view.tsx`
- `components/screen-container.tsx`
- `components/themed-view.tsx`
- `components/ui/collapsible.tsx`
- `components/ui/icon-symbol.ios.tsx`
- `components/ui/icon-symbol.tsx`
- `connector_visual_sources.md`
- `constants/const.ts`
- `constants/oauth.ts`
- `constants/theme.ts`
- `crm_contact_and_analytics_design.md`
- `crm_persistence_design.md`
- `design.md`
- `drizzle.config.ts`
- `drizzle/0000_elite_eternals.sql`
- `drizzle/0001_demonic_lockjaw.sql`
- `drizzle/0002_vengeful_cable.sql`
- `drizzle/0003_past_tomorrow_man.sql`
- `drizzle/0004_lovely_marvel_zombies.sql`
- `drizzle/0005_watery_hawkeye.sql`
- `drizzle/0006_equal_firebrand.sql`
- `drizzle/0007_fair_inhumans.sql`
- `drizzle/0008_giant_santa_claus.sql`
- `drizzle/0009_connector_oauth_vault.sql`
- `drizzle/meta/0000_snapshot.json`
- `drizzle/meta/0001_snapshot.json`
- `drizzle/meta/0002_snapshot.json`
- `drizzle/meta/0003_snapshot.json`
- `drizzle/meta/0004_snapshot.json`
- `drizzle/meta/0005_snapshot.json`
- `drizzle/meta/0006_snapshot.json`
- `drizzle/meta/0007_snapshot.json`
- `drizzle/meta/0008_snapshot.json`
- `drizzle/meta/0009_snapshot.json`
- `drizzle/meta/_journal.json`
- `drizzle/migrations/.gitkeep`
- `drizzle/relations.ts`
- `drizzle/schema.ts`
- `eslint.config.js`
- `expo-env.d.ts`
- `global.css`
- `google_oauth_setup_status.md`
- `hooks/use-auth.ts`
- `hooks/use-color-scheme.ts`
- `hooks/use-color-scheme.web.ts`
- `hooks/use-colors.ts`
- `hooks/use-persistent-crm.ts`
- `hubspot_cli_setup_guide.md`
- `integration_boundary.md`
- `lib/_core/api.ts`
- `lib/_core/auth.ts`
- `lib/_core/manus-runtime.ts`
- `lib/_core/nativewind-pressable.ts`
- `lib/_core/theme.ts`
- `lib/automation-rule-engine.ts`
- `lib/connector-branding.ts`
- `lib/connector-catalog.ts`
- `lib/crm-store.ts`
- `lib/csv-asset-reader.ts`
- `lib/csv-import.ts`
- `lib/deal-analytics.ts`
- `lib/non-social-webhook-verification.ts`
- `lib/social-asset-policy.ts`
- `lib/social-delivery-policy.ts`
- `lib/social-provider-event-mapper.ts`
- `lib/social-provider-profiles.ts`
- `lib/social-webhook-verification.ts`
- `lib/theme-provider.tsx`
- `lib/trpc.ts`
- `lib/utils.ts`
- `metro.config.js`
- `nativewind-env.d.ts`
- `oauth_provider_requirements.md`
- `oauth_setup_progress.md`
- `package.json`
- `pnpm-lock.yaml`
- `scripts/build-connector-catalog.mjs`
- `scripts/create_app_icon.py`
- `scripts/generate_qr.mjs`
- `scripts/load-env.js`
- `scripts/reset-project.js`
- `server/_core/context.ts`
- `server/_core/cookies.ts`
- `server/_core/dataApi.ts`
- `server/_core/env.ts`
- `server/_core/heartbeat.ts`
- `server/_core/imageGeneration.ts`
- `server/_core/index.ts`
- `server/_core/llm.ts`
- `server/_core/notification.ts`
- `server/_core/oauth.ts`
- `server/_core/sdk.ts`
- `server/_core/storageProxy.ts`
- `server/_core/systemRouter.ts`
- `server/_core/trpc.ts`
- `server/_core/types/cookie.d.ts`
- `server/_core/types/manusTypes.ts`
- `server/_core/voiceTranscription.ts`
- `server/ai-automation.ts`
- `server/automation-worker.ts`
- `server/connector-oauth-routes.ts`
- `server/connector-oauth.ts`
- `server/db.ts`
- `server/routers.ts`
- `server/storage.ts`
- `shared/_core/errors.ts`
- `shared/const.ts`
- `shared/types.ts`
- `social_webhook_research.md`
- `tailwind.config.js`
- `template.json`
- `tests/ai-automation.test.ts`
- `tests/ai-draft-and-connector-branding.test.ts`
- `tests/auth.logout.test.ts`
- `tests/automation-rule-engine.test.ts`
- `tests/connector-catalog.test.ts`
- `tests/connector-oauth.test.ts`
- `tests/crm-store.test.ts`
- `tests/csv-asset-reader.test.ts`
- `tests/csv-import.test.ts`
- `tests/deal-analytics.test.ts`
- `tests/non-social-webhook-verification.test.ts`
- `tests/social-asset-policy.test.ts`
- `tests/social-delivery-policy.test.ts`
- `tests/social-provider-event-mapper.test.ts`
- `tests/social-webhook-verification.test.ts`
- `theme.config.d.ts`
- `theme.config.js`
- `todo.md`
- `tsconfig.json`
- `uploaded_update_brief_notes.md`

## Reading order

1. Read `00_MASTER_INDEX.md`.
2. Read `01_ARCHITECTURE_AND_STATE.md`.
3. Read `02_ASSET_MANIFEST.md`, `03_ROUTE_AND_ENVIRONMENT_INVENTORY.md`, and `04_EXPORT_COMPLETENESS.md`.
4. Read every `Vintage_Automations_Code_Part_*.md` in numeric order.
5. Review `05_PDF_BUILD_MANIFEST.md`, `06_PDF_VERIFICATION.md`, and `07_VALIDATION_REPORT.json` as supporting evidence.
6. Reconstruct the project using the exact paths and code; supply required secrets through a secure environment, never by inventing them.
