# Development — Aegis Vision

## Local setup

No build step, no dependencies, no environment variables.

```bash
git clone https://github.com/Arifcodes11/aegis-vision.git
cd aegis-vision/frontend
python3 -m http.server 8000
# open http://localhost:8000
```

Webcam detection needs a secure context (`https://` or `localhost`) and
camera permission; everything else works from the file system.

## Scripts

There are no npm scripts — this is a static site. Serve the folder
with any static server (see above) and reload to see changes.

## Environment variables

None. This static demo uses no environment variables and no API keys.

Never commit real secrets. Local values belong in an untracked env file;
production values belong in the hosting provider's settings. If a secret
is ever pasted into chat, an issue or a commit, rotate it immediately.

## Workflow

1. Branch from `main` with a descriptive name (`feat/…`, `fix/…`,
   `docs/…`).
2. Make one focused change; keep formatting consistent with
   `.editorconfig`.
3. Verify (below), then open a PR using the template. Commits follow
   Conventional Commits — see [PRINCIPLES.md](PRINCIPLES.md).
4. Address review comments; squash-merge once approved and verified.

## Verification checklist

- Serve locally and click through landing, console, camera grid,
  heatmap, zones, incidents, analytics and export (JSON/CSV).
- Toggle light/dark themes and the privacy-blur option; check keyboard
  navigation.
- Confirm https://getaegisvision.vercel.app returns 200 after deploy.

There is currently no automated test suite in this repository, so the
manual checks above are the merge gate — run them and state the result
honestly in the PR.
