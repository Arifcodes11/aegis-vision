# Original Architecture (2024) → Aegis Vision (2026)

## The 2024 academic project

The original project was a single-file Python desktop application (`final_new.py`, ~374 lines, preserved in this repository's git history) built as an academic surveillance-camera system:

- **GUI:** Tkinter desktop windows for adding/removing records and running detection.
- **Vision:** OpenCV for camera capture and frame handling, with a face-recognition library for encoding and comparing faces.
- **Storage:** MongoDB with GridFS for record data and stored images.
- **Alerting:** Twilio SMS notifications plus a location lookup when a match was detected.
- **Runtime:** Local desktop only — required Python, a local/remote MongoDB, Twilio credentials and a webcam; no web UI, no deployment.

## What changed in the 2026 rebuild

Aegis Vision is a ground-up rebuild with a different product idea: **privacy-first surveillance operations** for campuses, malls and smart-city zones.

| Aspect | 2024 original | Aegis Vision (2026) |
|---|---|---|
| Product | Desktop identification tool | Web operations console |
| Vision scope | Face encoding + identity matching | **Detection only** — counts, boxes, privacy blur; no templates, no matching |
| Data | MongoDB/GridFS records + images | Synthetic demo data in `localStorage`; no frames stored |
| Alerts | Twilio SMS | In-console incident workflow (acknowledge → dispatch → resolve), simulated & labelled |
| New capabilities | — | Crowd-density heatmap, zones/alert-rules CRUD, camera health/uptime, analytics, audit log, JSON/CSV export |
| Stack | Python · Tkinter · OpenCV · MongoDB · Twilio | Vanilla HTML/CSS/JS · browser FaceDetector API · Vercel static hosting |
| Cost / keys | DB + Twilio account required | Free, no card, no API keys, zero backend |

The original source file is not republished in the rebuilt tree; it remains available in git history for reference. No credentials, phone numbers or personal data from the original were carried into the rebuild.
