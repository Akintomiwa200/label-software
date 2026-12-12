# Security Policy

## Supported versions

TagPrint is pre-1.0. Security fixes land on the latest `main` and the most
recent release tag.

| Version | Supported |
| --- | --- |
| Latest release | ✅ |
| `main` | ✅ |
| Older releases | ❌ |

## Reporting a vulnerability

**Please do not open a public issue for security problems.**

Use GitHub's private vulnerability reporting:

1. Open <https://github.com/Akintomiwa200/label-software/security/advisories/new>.
2. Describe the issue, affected component (desktop or backend), and version.
3. Include reproduction steps, impact, and any suggested fix.

If private reporting is unavailable, contact the maintainer through
<https://github.com/Akintomiwa200> and ask for a private channel before sharing
details.

### What to include

- TagPrint version and operating system.
- Steps to reproduce, or a proof of concept.
- The security impact you believe the issue has.
- Logs or screenshots with personal data redacted.

### What to expect

- Acknowledgement within a few business days.
- An assessment and remediation plan after triage.
- Credit in the release notes if you would like it, once a fix is published.

Please give us reasonable time to fix the issue before public disclosure. This
project does not currently offer a bug bounty.

## Scope

In scope:

- Electron main/preload/renderer isolation and IPC boundary issues.
- Injection into generated print HTML or PDF output.
- Local database handling (path traversal, unsafe file access).
- Backend request handling, sync logic and CORS configuration.
- Packaging and update-path issues in release artifacts.

Out of scope:

- Vulnerabilities in third-party dependencies that are already publicly known
  and have no project-specific impact. Report those upstream and open a
  Dependabot PR if appropriate.
- Attacks that require an already-compromised device or an unlocked user
  session.
- Missing security hardening that has no demonstrated impact (for example,
  recommendations without a reproduction).

## Known limitations

These are intentional limitations of the current scaffold, not vulnerabilities:

- The backend has **no authentication or authorisation** yet and stores tags in
  memory. Do not expose it to the public internet. Add authentication and a
  persistent database before any shared deployment.
- The desktop SQLite database is **not encrypted at rest**. It inherits the
  operating system's disk and account protections. Use full-disk encryption if
  that matters for your data.
- Release builds are currently **unsigned** unless signing secrets are
  configured. Unsigned artifacts may trigger SmartScreen or Gatekeeper warnings.

## Safe harbour

We will not pursue legal action against researchers who:

- Make a good-faith effort to avoid privacy violations, data destruction and
  service interruption.
- Only interact with accounts and data they own or have explicit permission to
  test.
- Report findings privately and give us time to respond before disclosure.

Thank you for helping keep TagPrint and its users safe.
