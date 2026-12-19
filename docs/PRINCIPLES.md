# Development Principles — Aegis Vision

How Aegis Vision, a privacy-first surveillance operations demo (crowd density, restricted zones, camera health, incident response) that detects without identifying anyone is built and maintained. Started in 2024 as an academic surveillance-camera project; rebuilt in 2026 as Aegis Vision.
Maintainer: [Mohammed Arif](https://github.com/Arifcodes11).

## Principles

- **SOLID.** Small units with one responsibility, depending on stable
  interfaces/seams rather than concrete details, so a part can change
  without rewriting its neighbours.
- **DRY.** Shared rules (validation, auth checks, formatting, UI
  primitives) live in one place and are reused, never copy-pasted.
- **KISS.** Prefer the simplest design that solves the real problem;
  complexity must earn its place.
- **YAGNI.** Build for today's verified need, not speculative futures.
  Leave a clean seam where growth is likely instead of building it now.
- **Separation of concerns / layered design.** Presentation, transport
  (routes/API), domain logic and data access stay in distinct layers with
  one-way dependencies. See [ARCHITECTURE.md](ARCHITECTURE.md).
- **12-Factor.** Configuration comes from the environment, backing
  services are attached resources, logs go to stdout, and the same build
  runs locally and in production. See [DEPLOYMENT.md](DEPLOYMENT.md).
- **Secure by design.** Least privilege, validate all input, never commit
  secrets, and enforce authorization on the server side of any trust
  boundary — client-side checks are UX, not security.
- **Testing & verification.** Changes are verified before merge (lint,
  production build, and exercising the affected flow end to end). There
  is currently no automated test suite in this repository; adding one for
  the highest-risk logic is welcome, and new logic should be written so
  it can be tested in isolation. Never claim a check passed that was not
  run.
- **Conventional Commits.** Commit messages follow
  `type(scope): summary` (`feat`, `fix`, `docs`, `refactor`, `chore`, …)
  so history stays readable and releases can be derived from it.
- **Pull-request reviews.** Every change lands through a PR that states
  what changed and how it was verified, stays small and focused, and is
  reviewed against these principles before merge. No direct pushes of
  unreviewed feature work to `main`.

## How this shows up in this codebase

- **Separation of concerns.** Markup (`frontend/index.html`), presentation (`frontend/css/styles.css`), synthetic data (`frontend/js/data.js`) and behaviour (`frontend/js/app.js`) are separate files with separate jobs, even without a framework or build step.
- **KISS / YAGNI.** Zero dependencies and no build step: the demo runs from any static host or `python3 -m http.server`, which is all a synthetic-data console needs.
- **Privacy & secure by design.** Detection runs on-device, stores no biometric data, and transmits nothing; `frontend/vercel.json` sets `X-Content-Type-Options`, `Referrer-Policy` and a restrictive `Permissions-Policy` (camera for this origin only).
- **Honest simulation.** Simulated events and synthetic feeds are labelled as such in the UI and docs; analytics are computed from the demo data in the browser (CSS bars, no chart library) rather than presented as real measurements.
- **Graceful degradation.** Where the `FaceDetector` API is unavailable, the console falls back to clearly-marked simulated markers instead of failing.

## Related docs

- [Architecture](ARCHITECTURE.md) · [Development](DEVELOPMENT.md) ·
  [Deployment](DEPLOYMENT.md) · [Contributing](../CONTRIBUTING.md)
