# Vintage Automations — Source Package

This package contains the latest portable source code for the **Vintage Automations** mobile CRM and supervised automation platform.

## Included

| Area | Contents |
|---|---|
| Mobile app | Expo Router screens, components, hooks, styles, and assets |
| Backend | Express and tRPC routes, database access, protected OAuth, automation, webhook, and AI services |
| Database | Drizzle schema and applied migrations |
| Tests | Vitest regression tests and package scripts |
| Configuration | Dependency manifests and non-secret project configuration |

## Intentionally excluded

The archive does **not** include `node_modules`, build output, development caches, local logs, `.git`, or any `.env` file. OAuth client secrets, database credentials, authentication keys, and provider tokens are never included.

## Run locally

1. Install Node.js 22 and pnpm 9 or newer.
2. Copy `.env.example` if your environment provides one, then configure the required secrets securely.
3. Run `pnpm install`.
4. Run `pnpm dev`.

## Validate

Run the following before making changes available:

```bash
pnpm check
pnpm test
pnpm lint
```

> The package reflects the current checkpointed Google OAuth readiness work. HubSpot app registration remains incomplete and requires a developer-platform OAuth project.
