<p align="center"><img src="assets/favicon.svg" width="72" alt="Aegis Vision logo"></p>
<h1 align="center">Aegis Vision</h1>
<p align="center"><b>Privacy-first AI surveillance operations</b><br>Crowd density · Restricted zones · Camera health · Incident response</p>
<p align="center"><a href="https://aegis-vision-seven.vercel.app"><b>Live demo</b></a> · <a href="docs/ORIGINAL_ARCHITECTURE.md">Original 2024 architecture</a></p>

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
| Frontend | Vanilla HTML / CSS / JavaScript (modular: `index.html`, `css/`, `js/`) |
| Detection | Browser `FaceDetector` API (on-device) + simulated fallback |
| Persistence | `localStorage` (zones, incidents, audit, theme) |
| Hosting | Vercel Hobby (static, `vercel.json` clean URLs + security headers) |
| Original (2024) | Python · Tkinter · OpenCV · MongoDB/GridFS · Twilio — see [`docs/ORIGINAL_ARCHITECTURE.md`](docs/ORIGINAL_ARCHITECTURE.md) |

## Run locally

```bash
git clone https://github.com/Arifcodes11/aegis-vision.git
cd aegis-vision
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
├── assets/favicon.svg          # Shield-eye logo mark
├── docs/
│   ├── ORIGINAL_ARCHITECTURE.md
│   └── screenshots/            # Live screenshots added after deployment
└── vercel.json
```

## Screenshots

_Live screenshots are added in [`docs/screenshots/`](docs/screenshots/) after deployment._

## Author

**Mohammed Arif** — [@Arifcodes11](https://github.com/Arifcodes11)
