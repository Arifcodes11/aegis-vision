<p align="center"><img src="frontend/assets/favicon.svg" width="72" alt="Aegis Vision logo"></p>
<h1 align="center">Aegis Vision</h1>
<p align="center"><b>Privacy-first AI surveillance operations</b><br>Crowd density · Restricted zones · Camera health · Incident response</p>
<p align="center"><a href="https://getaegisvision.vercel.app"><b>🟢 Live demo — getaegisvision.vercel.app</b></a> · <a href="docs/ORIGINAL_ARCHITECTURE.md">Original 2024 architecture</a></p>

<p align="center"><img src="docs/screenshots/landing.jpg" width="680" alt="Aegis Vision landing page preview"></p>

Aegis Vision is a privacy-first surveillance operations platform for campuses, malls and smart-city zones. It monitors crowd density, restricted zones, unattended objects and camera health, and runs a full incident-response workflow — **without identifying anyone**. Detection is anonymized (counts + bounding boxes, optional privacy blur), there are no biometric templates, and nothing is stored or transmitted.

> Started in 2024 as an academic surveillance-camera project; rebuilt in 2026 as Aegis Vision.

## Highlights

- **Landing + operations console** — premium command-center UI, light/dark themes, fully responsive, keyboard-accessible.
- **Multi-camera grid** — four synthetic zone feeds with scan overlays, people counts, density, FPS/latency telemetry and pause/resume.
- **Webcam & image detection** — real on-device face detection via the browser `FaceDetector` API where available (count + boxes only), **privacy-blur toggle**, graceful simulated-marker fallback. Frames never leave the device.
- **Crowd-density heatmap** — per-zone occupancy against capacity, updated live.
- **Zones & alert rules** — CRUD for restricted-zone, crowd-density, unattended-object and camera-health rules; search/filter/sort/enable-disable, persisted in `localStorage`.
- **Incident response workflow** — simulate intrusion / unattended object / crowd surge / camera offline events, then acknowledge → dispatch (simulated team) → resolve, with response-time tracking. Simulated events are clearly labelled.
- **Camera health & uptime** — status, 30-day uptime, FPS, latency and people-now per camera.
- **Analytics** — crowd by zone, crowd-by-hour profile, incidents by type/status, average resolution time (CSS bars, no chart library).
- **Audit log & export** — every operator action logged; incident report export as JSON or CSV, generated locally.
- **Zero backend** — static HTML/CSS/JS, no API keys, no paid services, deploys free on Vercel Hobby.

## Honest scope

This is a working product demo with **synthetic cameras, zones and incidents**. It performs face *detection* only — it does not identify people, match faces, or store biometric data of any kind. A production deployment would connect real camera streams and a server-side rules engine behind the same console.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Vanilla HTML / CSS / JavaScript (modular: `frontend/index.html`, `frontend/css/`, `frontend/js/`) |
| Detection | Browser `FaceDetector` API (on-device) + simulated fallback |
| Persistence | `localStorage` (zones, incidents, audit, theme) |
| Hosting | Vercel Hobby (static, `frontend/vercel.json` clean URLs + security headers) |
| Original (2024) | Python · Tkinter · OpenCV · MongoDB/GridFS · Twilio — see [`docs/ORIGINAL_ARCHITECTURE.md`](docs/ORIGINAL_ARCHITECTURE.md) |

## Run locally

```bash
git clone https://github.com/Arifcodes11/aegis-vision.git
cd aegis-vision/frontend
python3 -m http.server 8000
# open http://localhost:8000
```

No build step, no dependencies, no environment variables. Webcam detection needs a secure context (`https://` or `localhost`) and camera permission; everything else works from the file system.

## Project structure

```
├── index.html                  # Landing page + operations console
├── css/styles.css              # Charcoal / signal-cyan / crimson design system
├── js/data.js                  # Synthetic seed data (cameras, zones, incidents)
├── js/app.js                   # Console logic, detection, CRUD, analytics, export
├── frontend/assets/favicon.svg          # Shield-eye logo mark
├── docs/
│   ├── ORIGINAL_ARCHITECTURE.md
│   └── screenshots/            # Live demo screenshots
└── vercel.json
```

## Screenshots
<table>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/landing.jpg" width="380" alt="Aegis Vision landing page"><br><sub><b>Landing</b> — product overview and live preview</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/console.jpg" width="380" alt="Operations console overview"><br><sub><b>Console</b> — KPIs, camera grid, crowd heatmap</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/cameras.jpg" width="380" alt="Live cameras view"><br><sub><b>Live Cameras</b> — feeds, telemetry, health</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/analytics.jpg" width="380" alt="Analytics view"><br><sub><b>Analytics</b> — crowd and incident insights</sub></td>
  </tr>
</table>

## Security

- **Strict response headers** (`vercel.json`) — Content-Security-Policy (`script-src 'self'`, no inline/eval scripts; `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy (camera same-origin only; microphone/geolocation/payment off), Cross-Origin-Opener/Resource-Policy and HSTS.
- **XSS-safe rendering** — every user-entered or `localStorage`-stored value is HTML-escaped before rendering, and stored data is schema-validated on load (enum whitelists, length caps, array size caps), so corrupted or tampered storage cannot inject markup.
- **Input limits** — zone/rule names and thresholds are trimmed and length-capped; image uploads are restricted to PNG/JPEG/WebP/GIF up to 8 MB (max 8000×8000) and processed only on-device.
- **Safe exports** — CSV cells are quoted and formula-injection-guarded (`=`, `+`, `-`, `@` prefixes neutralised); JSON/CSV reports are generated locally with fixed filenames.
- **Privacy** — webcam frames and uploaded images never leave the device, camera tracks stop on exit/page-hide, and there are no API keys, secrets, accounts or backend to compromise.

## Development & project structure

Static frontend only — there is intentionally no backend in this repository.

| Document | Contents |
| --- | --- |
| [docs/PRINCIPLES.md](docs/PRINCIPLES.md) | Development principles (SOLID, DRY, KISS, YAGNI, 12-Factor, secure by design) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Frontend/backend separation and repository layout |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Local setup, scripts and verification checklist |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Hosting, environment and rollback |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |

## Author

**Mohammed Arif** — [@Arifcodes11](https://github.com/Arifcodes11)

---

© 2024 Mohammed Arif. All rights reserved.
