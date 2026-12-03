# Vintage Automations CRM

Expo SDK 54 / React Native web client with an Express + tRPC API and MySQL/Drizzle persistence.

## Web build

`corepack enable && pnpm install --frozen-lockfile && pnpm run build:web`

Expo web output is published from `dist/` by Netlify (`netlify.toml`). The Express/tRPC backend and automation worker still require a separate Node runtime and HTTPS API origin. Set `EXPO_PUBLIC_API_BASE_URL` to that backend origin in Netlify; never place server secrets in `EXPO_PUBLIC_*` variables.

Use a newly rotated MySQL-compatible `DATABASE_URL`. Do not reuse credentials from the source archive: the archived PDF exposed a database credential. Add OAuth/provider secrets only after those providers have been registered and authorized.

## Validate

`pnpm check`, `pnpm test`, `pnpm lint`, `pnpm run build:web`.

## Known reconstruction blocker

The source handoff lists 10 PNG files under `assets/images/`, but their binary contents are absent from all six text exports and the PDF. Restore the originals from the originating project archive before attempting a complete build.
