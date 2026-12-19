# Deployment — Aegis Vision

Hosted as a **static site on Vercel (Hobby, free, no card)** with the
project **Root Directory set to `frontend`**. `frontend/vercel.json` enables clean URLs and sets security headers
(`X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, and a
`Permissions-Policy` allowing the camera for this origin only).

- **Root Directory change (2026-12-18 restructure):** set the Vercel
  project's Root Directory to `frontend`, then redeploy. Until that
  setting is changed and a new deployment completes, the live site
  continues to serve the previous deployment.
- Pushes to `main` deploy automatically once the root directory is set; rollback is reverting the commit
  or promoting a previous Vercel deployment.
- There is no backend to deploy and no environment to configure.
- Live demo: https://getaegisvision.vercel.app

## Environment variables (production)

None. This static demo uses no environment variables and no API keys.

## Release & rollback

- `main` is the deployable branch; merge only verified PRs.
- Record user-visible changes in [CHANGELOG.md](../CHANGELOG.md) under
  *Unreleased*.
- To roll back, revert the offending commit and redeploy (or promote the
  previous deployment in the hosting dashboard), then verify the live URL
  above returns 200.
