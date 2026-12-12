# Contributing to TagPrint

Thanks for taking the time to contribute. TagPrint is a small, focused
codebase: an Electron + React desktop app and a NestJS sync API. This guide
covers everything you need to go from a fresh clone to a merged pull request.

By participating, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).
For security vulnerabilities, follow [SECURITY.md](SECURITY.md) instead of
opening a public issue.

## Ways to contribute

- Report bugs with clear reproduction steps.
- Request features or label-template improvements.
- Improve documentation, error messages and accessibility.
- Add tests around printing, label rendering and sync behaviour.
- Fix issues labelled `good first issue` or `help wanted`.

## Development setup

### Prerequisites

| Tool | Version |
| --- | --- |
| Node.js | 22+ (24 LTS recommended) |
| pnpm | 12.x (`corepack enable`) |
| Git | Any recent version |

Native build tools are required for `better-sqlite3`:

- **Windows:** Visual Studio Build Tools with the "Desktop development with
  C++" workload.
- **macOS:** `xcode-select --install`.
- **Linux:** `build-essential` and `python3`.

### Install and run

The desktop app and backend are independent pnpm projects with separate
lockfiles. Install dependencies inside each folder you plan to work on.

```bash
git clone https://github.com/Akintomiwa200/label-software.git
cd label-software

# Desktop
cd desktop
pnpm install
pnpm dev

# Backend (second terminal)
cd backend
pnpm install
pnpm start:dev
```

See the [README](README.md) for configuration, packaging and troubleshooting.

## Project layout

```
desktop/src/main/       Electron main process (SQLite, IPC, printing)
desktop/src/preload/    contextBridge API and shared types
desktop/src/renderer/   React UI, pages, label rendering
backend/src/            NestJS modules, controllers, services
backend/test/           End-to-end tests
.github/workflows/      CI and release pipelines
```

### Architecture rules

- Keep privileged operations in the Electron **main** process. The renderer
  must go through `window.api` (preload) — never enable `nodeIntegration`.
- Treat the preload API as a contract. Update `src/preload/index.d.ts` when you
  add an IPC channel or return shape.
- Escape user-controlled strings before building print HTML (`escapeHtml` in
  `renderer/src/lib/tagRender.ts`).
- The desktop SQLite database is the source of truth. Sync must never block or
  break offline use.
- The backend is ESM. Relative imports end in `.js`, and `__dirname` is not
  available (use `import.meta.dirname`).
- Backend TypeScript is pinned to 6.x because the Nest CLI requires the
  compiler API. Do not bump it to 7.x until Nest supports it.

## Branching and commits

Create a short-lived branch from `main`:

```bash
git checkout main
git pull
git checkout -b feat/csv-import
```

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`.
Useful scopes: `desktop`, `backend`, `renderer`, `printing`, `docs`, `ci`.

Examples:

```
feat(printing): add copies-per-label control
fix(backend): keep soft-deleted tags out of sync results
docs: document release tagging
ci: cache pnpm store per package
```

Keep commits focused. Open a draft pull request early if you want feedback.

## Code style

- **Desktop:** TypeScript 7, strict mode, React function components. Two-space
  indentation, no semicolons, single quotes (match the existing files).
- **Backend:** Prettier with single quotes and trailing commas. Run
  `pnpm format` before committing; CI enforces `pnpm format:check`.
- Prefer small, typed functions. Avoid `any` in new renderer code — the
  preload types exist for a reason.
- Do not add a new dependency without checking whether an existing one (or a
  first-party Nest/Electron package) already solves the problem.
- Update the README when you change a script, environment variable or release
  process.

## Testing

Run the checks that match the code you changed.

```bash
# Backend
cd backend
pnpm format:check
pnpm lint
pnpm test
pnpm test:e2e
pnpm build

# Desktop
cd desktop
pnpm typecheck
pnpm build
```

Guidelines:

- Add or update unit tests for backend service/controller behaviour.
- Cover sync edge cases (newer/older timestamps, soft deletes, empty payloads).
- For renderer changes, at minimum ensure strict typecheck passes and verify
  the UI manually with `pnpm dev`.
- For printing changes, test with **Export PDF** and, if possible, a physical
  label printer. Note the printer model and label size in the PR.
- Do not weaken or delete existing tests to make a change pass.

## Pull request checklist

Before requesting review, confirm:

- [ ] The change is scoped to one problem and the branch is up to date with
      `main`.
- [ ] `pnpm typecheck` (desktop) and/or `pnpm lint && pnpm test && pnpm build`
      (backend) pass locally.
- [ ] New behaviour has tests, or the PR explains why tests are not practical.
- [ ] User-facing changes are reflected in the README or CHANGELOG.
- [ ] No secrets, database files, `node_modules`, `out/`, `dist/` or
      `release/` artifacts are committed.
- [ ] Screenshots or a short screen recording are attached for UI changes.
- [ ] The PR description links the related issue (`Closes #123`).

CI must be green before merge. Maintainers may squash commits; your branch may
be deleted after merge.

## Releases

Only maintainers publish releases.

1. Bump `version` in `desktop/package.json` and update `CHANGELOG.md`.
2. Merge to `main`.
3. Tag the merge commit `v<version>` and push the tag.
4. The `Release` workflow builds Windows, macOS and Linux artifacts and creates
   the GitHub Release.

The release job fails if the tag and `desktop/package.json` version differ.

## Reporting bugs

Open an issue using the bug report template and include:

- TagPrint version and operating system.
- Steps to reproduce, expected result and actual result.
- Printer model and label size for printing bugs.
- Relevant logs or screenshots (redact serial numbers and company data).

Feature requests are welcome too — describe the problem you are trying to solve
before proposing an implementation.

## Questions

Open a GitHub Discussion or comment on the relevant issue. Please keep
discussions respectful and on topic.
