# Vintage Automations CRM

A mobile-first CRM and supervised automation platform built with Expo Router, React Native Web, Express, tRPC, Drizzle ORM, and MySQL-compatible persistence.

## Project structure
- `app/` — Expo Router screens and navigation
- `components/`, `hooks/`, `lib/` — shared UI, client state, and API helpers
- `api/[...path].ts` — Vercel serverless entry point for the Express API
- `server/` — Express, tRPC, OAuth, automation, webhook, and storage services
- `drizzle/` — database schema and migrations
- `tests/` — Vitest regression tests
- `assets/` — application and connector assets

## Local development
Requirements: Node.js 22+ and pnpm 9+.
```bash
pnpm install
cp .env.example .env
pnpm dev
```

## Validation
```bash
pnpm check
pnpm test
pnpm lint
pnpm run build:web
```

## Vercel
The repository exports the Expo web client to `dist/` and routes API requests through the Express serverless function at `api/[...path].ts`. Vercel runs `pnpm run build:web` and publishes `dist`.

Configure server-only variables in Vercel Project Settings. Never put database, OAuth, session, or webhook secrets in `EXPO_PUBLIC_*` variables. The CRM requires a newly rotated `DATABASE_URL` and the authentication/OAuth settings used by the selected login flow. See `.env.example` for variable names.

## Security
A database credential was present in the previously committed source-export archive. Rotate it at the database provider. Removing the archive from the current source tree does not erase prior Git history; history rewriting is required to purge it completely.

## Asset recovery
The source export omitted ten raster image binaries. Temporary branded PNG assets are included to keep referenced image paths resolvable; replace them with the original artwork when available.
