# TagPrint Backend

The optional sync API for [TagPrint](../README.md), built with
[NestJS](https://nestjs.com/) 12 and TypeScript.

> **Scaffold status:** tags are stored in memory. Restarting the process clears
> them, and multiple instances do not share state. Add a real database and
> authentication before deploying this outside local development.

## Requirements

- Node.js 22+ (24 LTS recommended)
- pnpm 12.x (`corepack enable`)
- TypeScript 6.x — pinned because the Nest CLI requires the compiler API that
  TypeScript 7 does not expose yet

## Getting started

```bash
pnpm install
cp .env.example .env    # PowerShell: Copy-Item .env.example .env
pnpm start:dev
```

The API listens on <http://localhost:3000> by default. Verify it:

```bash
curl http://localhost:3000/health
# {"ok":true,"service":"tagprint-backend","time":"..."}
```

## Scripts

| Script | Description |
| --- | --- |
| `pnpm start:dev` | Watch mode |
| `pnpm start` | Run once |
| `pnpm build` | Compile with the Nest CLI to `dist/` |
| `pnpm start:prod` | Run `dist/main.js` |
| `pnpm lint` | Type-aware oxlint |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | End-to-end tests |
| `pnpm test:cov` | Unit tests with coverage |

## Environment

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `OBSERVE_APP_KEY` | unset | Optional NestJS Observe key |
| `OBSERVE_APP_SECRET` | unset | Optional NestJS Observe secret |

Telemetry is disabled unless both Observe values are set. To link the app:

```bash
npx @nestjs/observe link
```

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Starter greeting |
| `GET` | `/health` | Health probe |
| `GET` | `/tags` | List non-deleted tags |
| `GET` | `/tags/:id` | Get one tag |
| `POST` | `/tags` | Create or upsert |
| `PUT` | `/tags/:id` | Update by ID |
| `DELETE` | `/tags/:id` | Soft delete |
| `POST` | `/sync/tags` | Last-write-wins sync |

Example:

```bash
curl -X POST http://localhost:3000/tags \
  -H "Content-Type: application/json" \
  -d '{"id":"demo-1","companyName":"Acme Corp","deviceName":"Laptop","assetId":"AST-0042"}'
```

## Notes for contributors

- The project is ESM: relative imports end in `.js` and `__dirname` is not
  available (use `import.meta.dirname`).
- Tests run on Vitest; use `vi.fn()`, not `jest.fn()`.
- `src/main.ts` creates the app and listens on `PORT`.
- `src/app.module.ts` is the root module and conditionally enables Observe.
- Keep controllers thin; put behaviour in services so it can be unit tested.

See the root [CONTRIBUTING.md](../CONTRIBUTING.md) for the full workflow.
