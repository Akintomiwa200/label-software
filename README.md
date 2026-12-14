<div align="center">

# TagPrint

**Offline-first desktop app for printing company device tags.**

Create, preview and print asset labels for laptops, monitors, phones and other
company equipment — with QR codes, custom fields and label templates. Works
entirely offline, with an optional NestJS backend for sync.

[![CI](https://github.com/Akintomiwa200/label-software/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Akintomiwa200/label-software/actions/workflows/ci.yml)
[![Release](https://github.com/Akintomiwa200/label-software/actions/workflows/release.yml/badge.svg)](https://github.com/Akintomiwa200/label-software/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%E2%89%A522-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![pnpm](https://img.shields.io/badge/pnpm-12.29-F69220?logo=pnpm&logoColor=white)](https://pnpm.io)
![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-4b5563)

[Features](#features) ·
[Tech stack](#tech-stack) ·
[Getting started](#getting-started) ·
[Scripts](#scripts) ·
[Packaging](#packaging-installers) ·
[API](#backend-api) ·
[CI/CD](#cicd) ·
[Contributing](CONTRIBUTING.md)

</div>

---

## Why TagPrint?

Spreadsheets and handwritten stickers do not scale. TagPrint gives IT and
operations teams a small, dependable tool for labelling company hardware:
pick a template, fill in the device details, print on a thermal label printer,
and move on. No account, no internet connection and no cloud dependency
required.

The desktop app stores everything in a local SQLite database. A NestJS API is
included as a sync backend for teams that later want a shared inventory.

## Features

- **Device tags** — company name and logo, device name, model, serial number,
  asset ID, a QR code value and unlimited custom fields.
- **Label templates** — built-in Small (50 × 25 mm), Medium (70 × 35 mm) and
  Large (100 × 50 mm) sizes, plus custom sizes, layouts and field visibility.
- **Live preview** — see the label update as you type, before anything is
  printed.
- **Printing** — print directly to a system or label printer (Zebra, DYMO,
  Brother, etc.) with copies per label, or export a single label to PDF.
- **Local-first storage** — tags and templates live in SQLite on the user's
  machine. The app is fully usable offline.
- **Sync-ready backend** — NestJS API with tag CRUD and a last-write-wins sync
  endpoint, ready to be backed by a real database.
- **Secure Electron defaults** — context isolation on, Node integration off, a
  narrow preload bridge, and HTML escaping before rendering label markup.

## Tech stack

| Layer | Technology |
| --- | --- |
| Desktop shell | [Electron](https://www.electronjs.org/) 45 |
| UI | [React](https://react.dev/) 19 + [React Router](https://reactrouter.com/) 7 |
| Language | TypeScript (desktop 7, backend 6) |
| Bundler | [electron-vite](https://electron-vite.org/) 6 / [Vite](https://vite.dev/) 8 |
| Local database | [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) 13 |
| QR codes | [qrcode](https://github.com/soldair/node-qrcode) |
| API | [NestJS](https://nestjs.com/) 12 (ESM) |
| Tests | [Vitest](https://vitest.dev/) 5 + Supertest |
| Lint / format | [oxlint](https://oxc.rs/docs/guide/usage/linter) + Prettier |
| Packaging | [electron-builder](https://www.electron.build/) 26 |

## Architecture

```
┌──────────────────────────── desktop (Electron) ────────────────────────────┐
│                                                                            │
│  Renderer (React)            Preload (contextBridge)      Main process     │
│  ├─ Tags / Templates UI  ◄──► window.api (IPC)       ◄──► SQLite (local)   │
│  ├─ Live label preview                                    ├─ Printing      │
│  └─ Print / PDF export                                    └─ File dialogs  │
│                                                                            │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ optional HTTP sync
                                    ▼
                     backend (NestJS, in-memory today)
                     ├─ /tags CRUD
                     └─ /sync/tags (last-write-wins)
```

The renderer never touches Node or the filesystem directly. All privileged
work (database access, printer discovery, printing, PDF export) runs in the
main process behind explicit IPC handlers exposed by `src/preload`.

## Project structure

```
label-software/
├─ desktop/                     # Electron app
│  ├─ src/
│  │  ├─ main/                  # Main process: window, IPC, printing, SQLite
│  │  ├─ preload/               # contextBridge API + shared types
│  │  └─ renderer/              # React UI (pages, components, styles)
│  ├─ build/                    # macOS signing entitlements
│  ├─ resources/                # electron-builder resources
│  ├─ electron-builder.yml      # Packaging configuration
│  └─ electron.vite.config.ts
├─ backend/                     # NestJS sync API
│  ├─ src/
│  │  ├─ tags/                  # Controller, service, DTOs, entity
│  │  ├─ app.module.ts
│  │  └─ main.ts
│  └─ test/                     # End-to-end tests
├─ .github/workflows/           # CI and release pipelines
├─ CONTRIBUTING.md
├─ SECURITY.md
├─ CODE_OF_CONDUCT.md
└─ LICENSE
```

> The two packages have their own `package.json` and `pnpm-lock.yaml`. They are
> intentionally independent — install and run commands inside each folder.

## Getting started

### Prerequisites

| Requirement | Version |
| --- | --- |
| [Node.js](https://nodejs.org/) | 22 or newer (24 LTS recommended) |
| [pnpm](https://pnpm.io/) | 12.x |
| Build tools | Required to compile `better-sqlite3` for Electron |

Enable pnpm through Corepack if you do not have it:

```bash
corepack enable
corepack prepare pnpm@12.29.0 --activate
```

On Windows, install the **Desktop development with C++** workload from Visual
Studio Build Tools so native modules can build. On macOS, install Xcode Command
Line Tools (`xcode-select --install`). On Debian/Ubuntu, install
`build-essential python3`.

### 1. Clone the repository

```bash
git clone https://github.com/Akintomiwa200/label-software.git
cd label-software
```

### 2. Start the desktop app

```bash
cd desktop
pnpm install
pnpm dev
```

`pnpm install` also runs `electron-builder install-app-deps`, which rebuilds
`better-sqlite3` against the Electron ABI. The database is created on first
launch in Electron's `userData` directory.

### 3. Start the backend (optional)

Open a second terminal:

```bash
cd backend
pnpm install
pnpm start:dev
```

The API listens on <http://localhost:3000>. Confirm it is up:

```bash
curl http://localhost:3000/health
```

Then open **Settings** in the desktop app, set the API URL and, once sync
wiring lands, enable sync.

## Scripts

### Desktop (`desktop/`)

| Script | Description |
| --- | --- |
| `pnpm dev` | Run the app with hot reload |
| `pnpm typecheck` | Type-check the whole project with `tsc --noEmit` |
| `pnpm build` | Bundle main, preload and renderer into `out/` |
| `pnpm preview` | Preview the production bundle |
| `pnpm dist` | Build an installer for the current OS into `release/` |
| `pnpm dist:win` | Build the Windows NSIS installer |
| `pnpm dist:mac` | Build the macOS DMG |
| `pnpm dist:linux` | Build the Linux AppImage |
| `pnpm dist:unpack` | Build an unpacked app for quick smoke testing |

### Backend (`backend/`)

| Script | Description |
| --- | --- |
| `pnpm start:dev` | Run NestJS in watch mode |
| `pnpm start` | Run once without watch mode |
| `pnpm start:prod` | Run the compiled app from `dist/` |
| `pnpm build` | Compile with the Nest CLI |
| `pnpm lint` | Type-aware linting with oxlint |
| `pnpm format` / `pnpm format:check` | Write / verify Prettier formatting |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests (Supertest) |
| `pnpm test:cov` | Unit tests with coverage |

## Packaging installers

Build locally for the operating system you are on:

```bash
cd desktop
pnpm dist            # current platform
pnpm dist:win        # Windows  → release/TagPrint-<version>-win-x64-setup.exe
pnpm dist:mac        # macOS    → release/TagPrint-<version>-mac-<arch>.dmg
pnpm dist:linux      # Linux    → release/TagPrint-<version>-linux-x64.AppImage
```

Artifacts are written to `desktop/release/`. Builds are unsigned by default.
For distribution, configure code signing (Windows Authenticode and Apple
Developer ID + notarization) through electron-builder's standard environment
variables such as `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`,
`APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID`.

## Configuration

### Desktop

The app stores settings in `localStorage`:

| Key | Default | Purpose |
| --- | --- | --- |
| `tagprint.apiUrl` | `http://localhost:3000` | Backend base URL |
| `tagprint.syncEnabled` | `false` | Sync opt-in flag |

Tags and templates are stored in SQLite via Electron's
`app.getPath('userData')`:

| OS | Typical database location |
| --- | --- |
| Windows | `%APPDATA%\TagPrint\tagprint.db` |
| macOS | `~/Library/Application Support/TagPrint/tagprint.db` |
| Linux | `~/.config/TagPrint/tagprint.db` |

The folder name comes from the app name, so development builds may use
`tagprint-desktop` instead of `TagPrint`.

### Backend

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `OBSERVE_APP_KEY` | unset | Optional [NestJS Observe](https://observe.nestjs.com) app key |
| `OBSERVE_APP_SECRET` | unset | Optional NestJS Observe app secret |

Copy [`backend/.env.example`](backend/.env.example) to `backend/.env` and fill
in what you need. Without Observe credentials, telemetry stays disabled.

## Backend API

Base URL: `http://localhost:3000`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Starter greeting (`Hello World!`) |
| `GET` | `/health` | Health probe — returns `{ ok, service, time }` |
| `GET` | `/tags` | List non-deleted tags, newest first |
| `GET` | `/tags/:id` | Get one tag (or `null`) |
| `POST` | `/tags` | Create or upsert a tag |
| `PUT` | `/tags/:id` | Update a tag by ID |
| `DELETE` | `/tags/:id` | Soft-delete a tag |
| `POST` | `/sync/tags` | Push local changes and pull server changes |

Example tag payload:

```json
{
  "id": "3f1c9a7e-6f1b-4d5a-9b2e-2a7c8d4e1f00",
  "companyName": "Acme Corp",
  "deviceName": "Laptop",
  "model": "Dell Latitude 5420",
  "serialNumber": "SN-8X92K1",
  "assetId": "AST-0042",
  "customFields": { "Department": "IT" },
  "qrValue": "AST-0042",
  "templateId": "default-medium",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

Example sync request:

```json
{
  "since": "2026-01-01T00:00:00.000Z",
  "changes": []
}
```

The response contains `serverTime`, the number of applied changes and all
server-side changes newer than `since`.

> **Scaffold status:** `TagsService` keeps tags in memory. Restarting the API
> clears them, and concurrent instances do not share state. Replace it with a
> real database (PostgreSQL, SQLite or Prisma) before relying on sync in
> production. The desktop app's local database is the source of truth today.

## Printing notes

1. Install the printer driver and select the **exact label size** in the
   driver — for example 50 × 25 mm for the Small template.
2. Choose the matching template in TagPrint. Templates control the printable
   area, font size and which fields appear.
3. Print a single test label and check alignment. Use **Export PDF** to verify
   layout without wasting labels.
4. Thermal printers usually need the driver's margins set to zero and the
   label gap/calibration configured once per roll.

## Testing and quality

```bash
# Backend
cd backend
pnpm lint
pnpm test
pnpm test:e2e
pnpm build

# Desktop
cd desktop
pnpm typecheck
pnpm build
```

CI runs all of the above plus an unpacked Linux packaging smoke test. Desktop
UI tests and automated print-layout tests are on the roadmap; until then, the
renderer is guarded by strict TypeScript and the typecheck step.

## CI/CD

Two GitHub Actions workflows live in `.github/workflows/`:

### `ci.yml` — every push and pull request to `main`

- **Backend:** frozen install → Prettier check → oxlint → unit tests → e2e
  tests → Nest build → upload `dist` artifact.
- **Desktop:** frozen install → typecheck → electron-vite build →
  `electron-builder --dir` packaging smoke test.
- Concurrent runs for the same branch are cancelled automatically.

### `release.yml` — pushing a version tag

Pushing a tag such as `v0.1.0`:

1. Verifies the tag matches `desktop/package.json`'s version.
2. Builds Windows (NSIS), macOS (DMG) and Linux (AppImage) artifacts in
   parallel.
3. Publishes them to a GitHub Release with generated release notes.

To cut a release:

```bash
# 1. Bump the version (example: 0.1.0 → 0.2.0) in desktop/package.json
# 2. Commit and push the change
git add desktop/package.json
git commit -m "chore(release): v0.2.0"
git push origin main

# 3. Tag the same commit and push the tag
git tag v0.2.0
git push origin v0.2.0
```

If the tag and package version differ, the release fails fast. Builds are
unsigned until repository secrets for code signing are configured and the
`CSC_IDENTITY_AUTO_DISCOVERY` repository variable is set to `true`. Dependabot
opens grouped weekly updates for desktop, backend and GitHub Actions.

## Troubleshooting

**`better-sqlite3` fails with `NODE_MODULE_VERSION` or a missing binding**

The native module was built for a different Node/Electron version. Rebuild it:

```bash
cd desktop
pnpm exec electron-builder install-app-deps
pnpm dev
```

If that does not help, remove `node_modules` and reinstall.

**`pnpm: command not found`**

Run `corepack enable` and reopen the terminal, or install pnpm globally with
`npm install -g pnpm@12`.

**Backend says port 3000 is in use**

Run on another port with `PORT=3001 pnpm start:dev` (PowerShell:
`$env:PORT=3001; pnpm start:dev`) and update the desktop API URL.

**Printed labels are misaligned**

Confirm the printer driver's paper size matches the template exactly, set
driver margins to zero, and recalibrate the printer. Export to PDF first to
rule out layout issues.

**macOS blocks an unsigned build**

Right-click the app and choose **Open**, or clear the quarantine flag:

```bash
xattr -dr com.apple.quarantine /Applications/TagPrint.app
```

**Linux AppImage will not start**

Install FUSE (`libfuse2` on Debian/Ubuntu) or run the AppImage with
`--appimage-extract-and-run`.

## Roadmap

- [x] Local tag and template management with SQLite
- [x] Live preview and PDF export
- [x] Direct printing to system / label printers
- [x] NestJS sync API scaffold
- [ ] Wire desktop sync to `/sync/tags`
- [ ] Replace the in-memory backend store with a real database
- [ ] Bulk import/export (CSV) and label batches
- [ ] Automated renderer and print-layout tests
- [ ] Signed and notarized release builds

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the
development workflow, commit conventions and pull-request checklist, and
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community expectations. By taking
part, you agree to follow the Code of Conduct.

Please report security issues privately as described in [SECURITY.md](SECURITY.md)
rather than opening a public issue.

## License

Released under the [MIT License](LICENSE).

## Acknowledgements

Built with [Electron](https://www.electronjs.org/),
[React](https://react.dev/), [NestJS](https://nestjs.com/),
[better-sqlite3](https://github.com/WiseLibs/better-sqlite3) and
[node-qrcode](https://github.com/soldair/node-qrcode). Thanks to the open-source
maintainers who make projects like this possible.
