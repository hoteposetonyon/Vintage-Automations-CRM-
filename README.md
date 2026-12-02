# Vintage Automations CRM

Recovered application source for Vintage Automations.

This repository was reconstructed from the six numbered source-package exports. The original project is an Expo SDK 54 / React Native mobile CRM with an Express + tRPC backend, Drizzle ORM, MySQL-compatible persistence, an approval-oriented automation worker, and provider connector/OAuth boundaries.

## Current recovery status

- 181/181 inventoried text/config files restored to their original paths.
- Ten raster image assets are listed in the source manifest but were not present in the text exports. Restore them from the original binary asset archive before running Expo or producing native builds.
- The source export redacted credential-adjacent expressions in 13 files. Obvious code expressions and types were reconstructed where the intended form was unambiguous; all actual credentials remain environment-only.
- No production secrets or .env files are included.
- See [TECHNICAL_AUDIT.md](./TECHNICAL_AUDIT.md) for known issues and validation status.

## Requirements

- Node.js 22
- pnpm 9+
- MySQL-compatible database
- Platform runtime credentials for OAuth, storage, LLM and transcription services where required

## Install and validate

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm lint
pnpm build
```

Run the server and Expo web client with `pnpm dev` after restoring assets and configuring the required environment variables.

## Environment

See `03_ROUTE_AND_ENVIRONMENT_INVENTORY.md` in the source handoff for the environment variable inventory. Configure values through your deployment's secret manager. Never commit credentials.

## Recovery branch

The reconstructed source is on `recovery/reconstruct-source-tree`. It has not been merged into the original default branch.
