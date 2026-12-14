# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Contributor guide, security policy, code of conduct and changelog.
- CI workflow that lints, tests and builds both packages, plus a release
  workflow that publishes Windows, macOS and Linux installers.
- Dependabot configuration for desktop, backend and GitHub Actions.
- Backend `.env.example` and optional, credential-gated Observe telemetry.

### Changed

- Rewrote and expanded the project README.
- Pinned backend TypeScript to 6.x for Nest CLI compatibility.
- Increased Vitest hook timeouts to reduce cold-start flakiness.
- Electron Builder produces properly named artifacts in `desktop/release/`, with
  a branded application icon and macOS entitlements.

### Fixed

- `better-sqlite3` packaging configuration and native module unpacking.
- Backend build failing against the TypeScript 7 compiler API.
- Placeholder Observe credentials no longer initialise telemetry.

## [0.1.0] - 2026-12-12

### Added

- Electron + React desktop app for creating and printing company device tags.
- Tag fields: company name/logo, device name, model, serial number, asset ID,
  QR value and custom fields.
- Built-in Small (50 × 25 mm), Medium (70 × 35 mm) and Large (100 × 50 mm)
  label templates, plus custom templates and layouts.
- Live label preview with configurable field visibility.
- Print to system/label printers, choose copies per label, or export a PDF.
- Local-first SQLite storage with `dirty`/`syncedAt` sync metadata.
- Settings page for API URL, sync opt-in and printer discovery.
- NestJS backend scaffold with tag CRUD, health check and last-write-wins
  `/sync/tags` endpoint.

[Unreleased]: https://github.com/Akintomiwa200/label-software/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Akintomiwa200/label-software/releases/tag/v0.1.0
