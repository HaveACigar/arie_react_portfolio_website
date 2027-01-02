# Project Knowledge Base

This is the canonical, low-context map for future work on this repository.
Start here, then inspect only the files relevant to the task.

## 1. System boundaries

### Production website

- React 18 single-page application in `src/`.
- Static assets and downloadable files are in `public/`.
- Portfolio content is centralized in `src/data.js`.
- Routes are registered in `src/App.jsx`.
- `public/` is copied into `build/` by Vite; `build/` is generated and
  ignored.
- The root `package.json` owns the production build. The Python projects are
  separate applications and are not part of that build.

### Hosted services

- The production site is `https://www.arieswebsite.com`.
- Google Cloud App Engine hosts the static build for project
  `meta-method-216117`.
- GitHub Actions deploys on every push to `main`.
- EmailJS sends contact submissions.
- Firebase provides popup-first Google sign-in with redirect fallback and analytics.
- The ArieAI frontend calls a separate Cloud Run FastAPI service.
- Several project pages embed or link to separately deployed Cloud Run apps.
- There are no custom inbound webhook handlers in this repository. The only
  webhook-like production trigger is the GitHub `push` event in the deploy
  workflow.

## 2. Production source of truth

| Concern | Source of truth |
| --- | --- |
| Biography, experience, project metadata, live URLs | `src/data.js` |
| Browser routes and page composition | `src/App.jsx` |
| Theme state | `src/context.js` |
| Firebase initialization and Google provider | `src/components/firebase.js` |
| Authentication state | `src/auth/AuthContext.jsx` |
| Email delivery and reCAPTCHA | `src/components/contact/Contact.jsx` |
| Alternate unprotected EmailJS form | `src/components/contact/ContactMe.jsx` |
| Chat client and API fallback order | `src/components/chat/ChatAssistantPage.jsx` |
| RAG live/demo mode and streaming | `src/components/personalprojects/RagOpsPlatformPage.jsx` |
| Deploy trigger and build-time environment | `.github/workflows/deploy.yml` |
| App Engine routing, runtime, and scaling | `app.yaml` |
| Upload exclusions | `.gcloudignore` |
| Canonical public resume | `public/Arie_Resume.pdf` |

When content changes, prefer editing `src/data.js` over duplicating values in
components. When a route, project URL, or integration field changes, search for
the exact old URL or environment variable before editing.

## 3. Environment contract

Copy `.env.example` to `.env` for local builds. Vite exposes only `VITE_*`
variables, and they are baked into the JavaScript at build time. The deploy
workflow maps the existing GitHub Actions secrets into Vite's `VITE_*` build
variables.

| Variable(s) | Consumer and required behavior |
| --- | --- |
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | `Contact.jsx` and `ContactMe.jsx`; missing values break contact delivery. |
| `VITE_RECAPTCHA_SITE_KEY` | `App.jsx` provider and `Contact.jsx`; the main contact form executes an `contact_form` token. |
| `VITE_FIREBASE_*` | `firebase.js`; used for Auth and Analytics. Firebase initializes at application startup because `AuthProvider` is mounted in `src/index.jsx`. |
| `VITE_CHAT_API_URL` | Preferred ArieAI endpoint. The client also retains two Cloud Run fallback hostnames. |
| `VITE_RAG_OPS_API_URL` | Optional RAG backend. If absent or unhealthy, the RAG page uses its interactive local demo. |
| `VITE_EDA_DASHBOARD_URL` | Fallback if an EDA `liveDemo` URL is absent. Current `src/data.js` value takes precedence. |
| `VITE_CHURN_DASHBOARD_URL` | Fallback if a churn `liveDemo` URL is absent. Current `src/data.js` value takes precedence. |
| `VITE_NLP_DASHBOARD_URL` | Present in deployment configuration but not currently consumed by `src/`. |

Do not put server secrets or admin credentials in these variables: production
React variables are visible to website users. Keep private API credentials only
in the backend service or GitHub Actions environment where required.

## 4. Integration and route map

### Portfolio focus views

- `/` is a first-visit dark landing chooser for the Software Engineering and
  Data Analytics / Data Science views. The selection is stored in
  `localStorage` and subsequent visits redirect to the selected route.
- `/software-engineering` and `/data-science` are the two canonical portfolio
  views. Each page owns its field-specific featured project and filters project
  metadata by `category`.
- The fixed top bar switches between these views and persists the active choice.
  Project entries marked `both` can appear in both views; all others should
  remain limited to the matching discipline.
- `/personal-projects` is filtered using the persisted focus. Shared focus
  helpers live in `src/portfolioFocus.js`.

### Contact

- `/contact`: obtains a reCAPTCHA v3 token and sends an EmailJS request.
- `/contactme`: sends EmailJS without reCAPTCHA. Preserve this route only when
  its use is intentional; spam protection differs from `/contact`.
- The contact feature uses EmailJS, not Firestore. Firebase is not a contact
  database in this repository.

### ArieAI assistant

- Route: `/assistant`; `/assist` redirects there.
- Google sign-in uses `signInWithPopup` first and falls back to
  `signInWithRedirect` only for `auth/popup-blocked`. The SPA handler must use
  `Cross-Origin-Opener-Policy: unsafe-none` so Firebase can observe popup
  completion; retain the CSP, HSTS, and other security headers.
- Website AI requests require a verified Firebase user and use the authenticated
  `/chat/stream` path. The separate `/chat/public/stream` endpoint must be
  disabled or protected in the site-knowledge-chat-api repository with
  server-side reCAPTCHA, persistent quotas, and provider billing caps.
- Google-signed-in clients use Firebase ID tokens on:
  - `GET /sessions`
  - `GET /sessions/{id}`
  - `POST /chat/stream`
- Responses use SSE-style `data:` messages.
- The configured URL is tried before the two hard-coded Cloud Run fallbacks.
  Do not remove fallback handling without replacing its reliability behavior.

### RAG Ops demo

- Route: `/personal-projects/rag-ops-platform`.
- Live mode checks `/health`, reads `/metrics`, and calls `POST /ask/stream`.
- The in-browser demo remains functional when no backend is configured or the
  backend is unavailable.
- Local backend code is in `projects/rag_ops_platform/`.
- It supports CORS for localhost and the portfolio domains, with source
  ingestion, evaluation, streaming, TF-IDF/pgvector retrieval, optional OpenAI
  generation, and optional LangSmith tracing.
- `/ingest`, `/eval/run`, and `/eval/judge` require the server-only
  `RAG_ADMIN_API_KEY` in the `X-RAG-Admin-Key` header. If no key is configured,
  these routes fail closed. Never put this key in any `VITE_*` setting.

### Other outbound connections

- Fitness app is embedded at `/fitness-log`.
- EDA, churn, Snowflake finance, NLP, vision, forecasting, recommendation,
  A/B testing, SQL engineering, and big-data demos are hosted Cloud Run apps;
  their canonical URLs are in `src/data.js`.
- ML model deployment has a live `POST /predict` flow from
  `PersonalProjectDetailPage.jsx`, plus its public health/docs/metrics/drift
  endpoints.
- The Notion analysis and Render mobility app are external outbound links.
- The site loads Google Fonts and a Google reCAPTCHA script.

## 5. Deployment invariants

Do not remove or silently change these without an explicit deployment task:

1. `.github/workflows/deploy.yml` triggers on pushes to `main`.
2. The workflow installs with `npm ci`, writes the complete environment,
   builds with Node 24 using `npm run build:site`, authenticates with `GCP_SA_KEY`, and deploys
   project `meta-method-216117`.
3. `app.yaml` serves file-extension routes from `build/`, then falls back to
   `build/index.html` for React Router paths.
4. `/Arie_Resume.pdf` and `/Arie_Resume_general.pdf` remain no-cache aliases.
5. App Engine uses runtime `nodejs22` and `max_instances: 2`.
6. `.gcloudignore` must continue to exclude source/local-only material while
   allowing the generated `build/` directory.
7. The workflow runs with read-only repository permissions, serializes
   production deploys, audits runtime dependencies, and fails if server-secret
   patterns appear in the generated bundle.

The GitHub Actions secrets required by the workflow are:

- `GCP_SA_KEY`
- all existing `REACT_APP_*` secret names used as sources in the workflow's
  “Create .env file” step

## 6. Embedded subprojects

### Connected Infotainment Bridge

- Android project: `projects/connected_infotainment_bridge/android/`.
- Build with `cd projects/connected_infotainment_bridge/android && ./gradlew assembleDebug`.
- The verified evaluation APK is copied to
  `public/downloads/Connected-Infotainment-Bridge-v1.1.apk` and exposed from
  the project detail page.
- `app.yaml` has an exact APK handler to preserve the Android package MIME type
  and force a safe attachment download.
- The native C++ lifecycle tests run independently from the Android UI and
  should continue to pass before republishing the APK.

### RAG Ops

- Python requirement: 3.10+.
- Local setup: `cd projects/rag_ops_platform && make setup-all`.
- Local backend: `make run-backend`.
- Local frontend: `make run-frontend`.
- Tests: `make test-backend`.
- Docker option: `docker compose up --build`.
- Backend settings use the `RAG_*` prefix and are documented in
  `projects/rag_ops_platform/backend/.env.example`.
- Before exposing the backend publicly, set a long, random
  `RAG_ADMIN_API_KEY` in the server secret store and verify unauthenticated
  admin requests return HTTP 401/403.

### Snowflake Finance AI

- Self-contained Streamlit demo in `projects/snowflake_finance_ai_command_center/`.
- It generates in-memory finance data, writes no persistent database, and
  requires no external API keys for the portfolio demo.
- Dockerfile and `requirements.txt` are the deployment inputs.

## 7. Local-only utilities

These are ignored by the production deployment and, for some folders, by Git:

- `local_apps/job_tailor_assistant/` writes generated material under
  `private_job_docs/` and can optionally edit `src/data.js`. Its job discovery
  mode makes outbound requests to Greenhouse and Lever job-board APIs.
- `local_apps/paper_trading_bot/` uses Yahoo Finance through `yfinance` and
  persists simulated trades to a local CSV. It does not place broker orders.
- `private_job_docs/` may contain generated resumes and job descriptions. Do
  not scan it broadly, commit it, or use it as website data unless explicitly
  requested.
- `.tmp_resume_ref*` directories are scratch data, not production input.

## 8. Resume workflow

- Resume sync is manual: `npm run sync:resume`.
- The script reads `src/data.js`, rewrites the `PROJECTS` section in
  `resume/Arie_Resume_general.md`, and copies a generated general PDF over the
  canonical PDF only if that generated PDF already exists.
- The website download uses `public/Arie_Resume.pdf`.
- Do not re-enable the pre-commit auto-sync unless explicitly requested; the
  tracked hook currently performs no sync.

## 9. Efficient verification

Use the narrowest check that covers the change:

```bash
npm ci
npm run build:site
```

The `build:site` script is intentionally named differently from npm's
conventional `build` lifecycle hook. App Engine receives only the prebuilt
static output, and this prevents its Node buildpack from trying to rebuild
without the source files excluded by `.gcloudignore`.

The supported local/CI build runtime is Node 24.12 or newer because the
current secure Firebase browser modules require that floor.

Full dependency audit, including the build toolchain:

```bash
npm audit --audit-level=high
```

For RAG backend changes:

```bash
cd projects/rag_ops_platform
make test-backend
```

For integration changes, verify:

1. exact environment names exist in the workflow and `.env.example`;
2. URLs still match `src/data.js` and the consuming component;
3. the App Engine catch-all is unchanged;
4. the site root and affected endpoint return successfully;
5. no secret value was added to tracked files.

## 10. Last audited state

- Audit date: 2026-12-25.
- Production site returned HTTP 200.
- Both ArieAI fallback health endpoints returned HTTP 200.
- Fitness, EDA, churn, Snowflake finance, NLP, vision, time-series,
  recommendation, A/B, SQL engineering, model deployment, and big-data
  endpoints returned HTTP 200.
- The deploy workflow was active, all referenced Actions secret names were
  present, and the latest inspected deploy runs succeeded.
- No custom inbound webhook route or handler was found.

HTTP status checks prove network reachability at audit time, not functional
delivery to third-party services. EmailJS delivery, Firebase Google sign-in,
and reCAPTCHA acceptance still require exercising the browser flow with valid
test configuration.
