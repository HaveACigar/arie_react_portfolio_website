# Copilot Instructions

Read `PROJECT_KNOWLEDGE.md` before changing this repository. It is the
canonical map of architecture, integrations, environment variables, deployment
invariants, and verification commands.

## Fast path

- Most portfolio content belongs in `src/data.js`; keep route and component
  logic in sync with that data.
- Check `.github/workflows/deploy.yml` before changing any production URL or
  `VITE_*` setting.
- Treat `VITE_*` values as build-time values. Never commit a real `.env`.
- Preserve the App Engine catch-all route in `app.yaml`, the deploy-on-`main`
  workflow, Firebase auth initialization, chat API fallbacks, EmailJS
  parameters, and reCAPTCHA integration unless the task explicitly changes one.
- Do not modify generated `build/`, `private_job_docs/`, or ignored local app
  data as a shortcut.
- Validate the smallest relevant surface with `npm run build:site`. For integration
  work, also run the checklist in `PROJECT_KNOWLEDGE.md`.

## Scope rules

`src/` and `public/` are the production React site. Files in `projects/` are
self-contained portfolio demonstrations; files in `local_apps/` are local
utilities and are not deployed with the website. Ask before replacing an
external endpoint, changing authentication, or editing generated/private
content.
