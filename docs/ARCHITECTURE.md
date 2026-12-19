# Architecture — Aegis Vision

Aegis Vision, a privacy-first surveillance operations demo (crowd density, restricted zones, camera health, incident response) that detects without identifying anyone.

- **Live:** https://getaegisvision.vercel.app
- **Stack:** Vanilla HTML / CSS / JavaScript · Browser `FaceDetector` API (on-device) with simulated fallback · `localStorage` persistence · Vercel Hobby static hosting
- Static frontend only — there is intentionally no backend in this repository.
- Started in 2024 as an academic surveillance-camera project; rebuilt in 2026 as Aegis Vision.

## Frontend / backend separation

Aegis Vision is **frontend only, by design**: a static site with no
backend, no API keys and no server-side storage.

| Concern | Where it lives |
| --- | --- |
| UI (landing + console) | `frontend/index.html` + `frontend/css/styles.css` |
| Behaviour | `frontend/js/app.js` (detection, zone/incident CRUD, analytics, export) |
| Demo data | `frontend/js/data.js` — **synthetic** cameras, zones and incidents |
| Persistence | Browser `localStorage` (zones, incidents, audit log, theme) |
| Detection | On-device browser `FaceDetector` API (count + boxes only), simulated-marker fallback |
| Hosting | Vercel Hobby static, root directory `frontend` (`frontend/vercel.json` clean URLs + security headers) |

Honest scope: cameras, zones, incidents and telemetry are simulated.
Detection is anonymized — counts and bounding boxes with an optional
privacy blur. There is **no biometric identification**: no face matching,
no templates, and frames never leave the device.

The site was restructured into `frontend/` (2026-12-18) so the
frontend boundary is explicit in the repository layout. **Deployment
consequence:** the Vercel project's Root Directory must be set to
`frontend` before the next production deployment takes effect; until
then the live site keeps serving the previous deployment. A future
production system would add a separate backend service for real
camera-stream ingestion, a server-side rules engine and persistent
incident storage — no such backend exists or is faked here.

## Repository layout

```
frontend/             Static frontend — the Vercel root directory
  index.html          Landing page + operations console (single page)
  css/styles.css      Design system (charcoal / signal-cyan / crimson, themes)
  js/
    data.js           Synthetic seed data (cameras, zones, incidents)
    app.js            Console logic: detection, CRUD, analytics, export
  assets/favicon.svg  Shield-eye logo mark
  vercel.json         Clean URLs + security headers (hosting config)
docs/                 Principles, architecture, development, deployment,
                      ORIGINAL_ARCHITECTURE.md (2024 system), screenshots/
```

## Design notes

- Layering and the reasoning behind it are in
  [PRINCIPLES.md](PRINCIPLES.md); local setup is in
  [DEVELOPMENT.md](DEVELOPMENT.md); hosting is in
  [DEPLOYMENT.md](DEPLOYMENT.md).
- Keep new code in the layer it belongs to: UI in the presentation layer,
  request handling in routes/handlers, reusable logic in shared modules,
  and data access behind its existing boundary. If a change needs a new
  layer or moves files across layers, say so explicitly in the PR.
