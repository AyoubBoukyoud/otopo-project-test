# OTOPO Agency — landing page practical test

**Live:** https://otopo.ayoubboukyoud.tech · **Repository:** https://github.com/AyoubBoukyoud/otopo-project-test

A fast, accessible one-page website for a fictional digital agency, submitted as
part of the OTOPO Marketing Agency practical test. The project includes a validated
lead form, a shared API contract, responsive artwork, automated quality checks and a
production Docker deployment.

> The demonstration brand is **Morrowline Studio**, a fictional agency. All names,
> figures, testimonials and contact details are invented. Fictional results are kept
> separate from OTOPO's real company information and client assets.

![Desktop screenshot](docs/desktop.png)

## Features

- Mobile-first header, hero, services, social proof, FAQ, lead form and footer
- Shared browser/server validation with matching inline error messages
- Loading, success, server-validation, failure and timeout states
- Keyboard-operable controls, visible focus styles and reduced-motion support
- AVIF/WebP images at three widths with fixed dimensions and responsive sources
- One container serving the static React bundle and `/api/lead`
- Strict Content-Security-Policy, same-origin JSON only and per-client rate limiting on `/api/lead`
- Non-root runtime, read-only filesystem, health checks and automatic restart

## Technology

| Choice                     | Reason                                                                  |
| -------------------------- | ----------------------------------------------------------------------- |
| Vite + React + TypeScript  | Small static bundle, typed components and no unnecessary router or SSR  |
| Tailwind CSS Vite plugin   | Mobile-first utilities and centralized design tokens                    |
| Shared `validateLead()`    | One validation contract for the form and API, with no schema dependency |
| Node HTTP server           | Serves the production files and adapts the lead handler for a VPS       |
| Docker multi-stage build   | Reproducible build with a small runtime containing no npm dependencies  |
| Caddy                      | Existing VPS reverse proxy, automatic HTTPS and response compression    |
| oxlint + Prettier + Vitest | Consistent code quality and tests for validation and API behavior       |

No UI kit, animation library, form library, state manager, analytics or third-party
runtime scripts are used.

## Project structure

```text
api/lead.ts               lead validation and API response contract
server/index.ts           static file server, API adapter and health endpoint
shared/validateLead.ts    validation rules shared by browser and server
src/
  components/             page sections and form controls
  content/site.ts         fictional copy and service options
  hooks/useLeadForm.ts    form state, submission and focus management
  assets/                 responsive AVIF and WebP artwork
tests/                    validator and API unit tests
scripts/qa/               HTTP and browser quality checks
deploy/Caddyfile          production subdomain reverse-proxy block
Dockerfile                multi-stage production image
compose.yaml              local and production container definition
compose.vps.yaml          shared Caddy network on the VPS
```

## Run locally

Requires Node 22 or later; `.nvmrc` pins Node 24.

```bash
npm ci
npm run dev
```

Vite serves the front end at `http://localhost:5173`. To run the complete production
application, including the API:

```bash
npm run build
npm start
```

Open `http://localhost:3000`.

### Docker

```bash
docker compose up --build
```

The complete application is available at `http://localhost:3000`. Stop it with
`docker compose down`.

## Quality commands

| Command                | Purpose                                              |
| ---------------------- | ---------------------------------------------------- |
| `npm run lint`         | Run oxlint                                           |
| `npm run format:check` | Check Prettier formatting                            |
| `npm test`             | Run validator and API unit tests                     |
| `npm run build`        | Type-check and build the browser and Node bundles    |
| `npm run qa:api`       | Exercise the real lead handler over HTTP             |
| `npm run qa:browser`   | Check responsive layout, axe and keyboard/form flows |

The browser check expects Chromium at `/usr/bin/chromium` and a running site at
`http://127.0.0.1:5173`. Override these with `CHROME_PATH` and `BASE_URL`:

```bash
BASE_URL=http://127.0.0.1:3000 npm run qa:browser
```

CI runs formatting, linting, tests, the production build and a Docker image build on
every push to `main` and every pull request.

## Deployment

Production runs the same Docker image behind a Caddy reverse proxy, which terminates
HTTPS (automatic certificates), compresses responses and adds HSTS. The container
publishes no public port.

```bash
# .env next to the compose files (not committed)
PROXY_NETWORK=<name of the Caddy Docker network>

docker compose -f compose.yaml -f compose.vps.yaml up -d --build
```

`compose.vps.yaml` joins the proxy network and sets `TRUST_PROXY=1`, so rate limiting
uses the client address Caddy puts in `X-Forwarded-For`. `deploy/Caddyfile` holds the
site block. The container runs as a non-root user with a read-only filesystem, no
Linux capabilities, memory, CPU and process limits, rotated logs and a health check
on `/healthz`.

## Lead form and API

| Field   | Required | Rule                                                            |
| ------- | -------- | --------------------------------------------------------------- |
| Name    | Yes      | 2–80 characters after trimming                                  |
| Email   | Yes      | Basic address pattern, maximum 254 characters                   |
| Company | No       | Maximum 100 characters                                          |
| Service | Yes      | One of four services or “Not sure yet”                          |
| Budget  | Yes      | One of four ranges                                              |
| Message | Yes      | 20–1,000 characters with a live counter                         |
| Website | Honeypot | Must be empty; a filled field receives a quiet success response |

The form validates on blur and on change after the first submission. Invalid fields
receive linked inline errors, and focus moves to the first invalid control. During
submission the form is `aria-busy`, duplicate requests are blocked and the request is
aborted after ten seconds. Success moves focus to the thank-you heading. Server and
network failures retain the entered values.

### `POST /api/lead`

| Status | Meaning                                                           | Response                                             |
| ------ | ----------------------------------------------------------------- | ---------------------------------------------------- |
| `201`  | Valid lead or filled honeypot                                     | `{ "ok": true, "id": "lead_…" }`                     |
| `400`  | Malformed JSON                                                    | `{ "ok": false, "error": "Invalid JSON" }`           |
| `405`  | Method other than POST, with `Allow: POST`                        | `{ "ok": false, "error": "Method not allowed" }`     |
| `413`  | Body larger than 10 KB                                            | `{ "ok": false, "error": "Payload too large" }`      |
| `403`  | `Origin` header from another site                                 | `{ "ok": false, "error": "Forbidden" }`              |
| `415`  | Body is not `application/json`                                    | `{ "ok": false, "error": "Unsupported media type" }` |
| `422`  | Field validation failed                                           | `{ "ok": false, "errors": { "email": "…" } }`        |
| `429`  | More than 5 requests a minute from one client, with `Retry-After` | `{ "ok": false, "error": "Too many requests" }`      |
| `500`  | Unexpected server failure                                         | `{ "ok": false, "error": "Something went wrong" }`   |

Only same-origin JSON is accepted: a cross-site form or `text/plain` request cannot
submit leads. Input is trimmed, unknown keys are ignored and raw lead content is never
echoed.
Logs contain only a one-line summary without the message text. **Leads are not stored
or emailed.**

Demo addresses:

- `slow@example.com` waits three seconds to demonstrate the loading state.
- `fail@example.com` returns `500` to demonstrate error recovery.

## Accessibility and performance

Target: WCAG 2.2 AA.

- Semantic landmarks, one `h1`, ordered section headings and a skip link
- Visible focus rings and minimum 44 × 44 px interactive targets
- Real labels, required-field text and `aria-describedby` error associations
- Native FAQ buttons with `aria-expanded` and `aria-controls`
- Decorative SVGs hidden from assistive technology and reduced-motion support
- Responsive images, system fonts, no layout shift and no third-party requests

Verified with `npm run qa:browser` against the production server build, with the
Content-Security-Policy enforced:

- **0 axe violations** and no console errors at 320, 375, 768, 1024 and 1440 px
- **No horizontal overflow** at any tested width
- Keyboard skip link, FAQ, validation focus, loading, success, reset, server `422`
  and error recovery checks passed; after a failed send, focus stays on the button
- 30 unit, API and HTTP server tests pass in CI

![axe results](docs/axe-results.png)

Lighthouse mobile, measured locally against the production Node server:

| Measure                  | Budget   | Result |
| ------------------------ | -------- | ------ |
| Performance              | ≥ 95     | 98     |
| Accessibility            | ≥ 95     | 100    |
| Best practices           | ≥ 95     | 100    |
| SEO                      | ≥ 95     | 100    |
| JavaScript, gzipped      | < 100 KB | 76 KB  |
| CSS, gzipped             | < 15 KB  | 7 KB   |
| Largest Contentful Paint | < 2.5 s  | 2.4 s  |
| Cumulative Layout Shift  | < 0.05   | 0      |

The local Node server does not compress responses (about 300 KB transferred); in
production Caddy serves them compressed with zstd or gzip.

[Full Lighthouse report](docs/lighthouse/mobile-report.html)

![Lighthouse mobile scores](docs/lighthouse/mobile-scores.png)

## Time spent

| Area                                                             | Hours   |
| ---------------------------------------------------------------- | ------- |
| Initial build, local QA and documentation                        | 0.6     |
| Final verification and release preparation                       | 0.1     |
| Containerization, VPS configuration and deployment documentation | 0.4     |
| **Total tracked time**                                           | **1.1** |

Times are derived from commit and command timestamps and rounded to the nearest 0.1
hour. Untracked gaps are excluded.

## What I would improve next

- Persist leads in PostgreSQL and send a notification through a transactional email provider
- Add Cloudflare Turnstile and a shared rate-limit store before accepting real submissions
- Run Playwright end-to-end tests in CI and add a real-device/screen-reader audit
- Add privacy-friendly analytics and A/B testing only if required by the project
- Add a headless CMS, translations and dark mode when content requirements justify them

## Credits

- Hero photo: [Unsplash](https://images.unsplash.com/photo-1497366754035-f200968a6e72),
  under the Unsplash License; resized and converted with sharp
- Icons: hand-drawn inline SVG
- All demonstration copy, statistics and testimonials are fictional
