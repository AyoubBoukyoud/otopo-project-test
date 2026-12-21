# OTOPO Agency — landing page practical test

**Live:** https://otopo.ayoubboukyoud.tech · **Repository:** https://github.com/AyoubBoukyoud/otopo-project-test

**Admin inbox:** https://otopo.ayoubboukyoud.tech/admin. The password is sent to the
OTOPO reviewers with the submission and is not stored in this repository.

A fast, accessible one-page website for a fictional digital agency, submitted as
part of the OTOPO Marketing Agency practical test. The project includes a validated
lead form, a password-protected admin inbox that receives every submission, a shared
API contract, responsive artwork, automated quality checks and a production Docker
deployment.

> The demonstration brand is **Morrowline Studio**, a fictional agency. All names,
> figures, testimonials and contact details are invented. Fictional results are kept
> separate from OTOPO's real company information and client assets.

![Desktop screenshot](docs/desktop.png)

## At a glance

- **Brief:** hero, services, proof and FAQ sections; a lead form with validation,
  loading, error and thank-you states; a backend endpoint; mobile-first,
  performance and accessibility. All done, with fictional content only.
- **Current local build:** Lighthouse mobile 100 / 100 / 100 / 100 on the deployed
  baseline, 0 axe violations and no horizontal scroll from 320 to 1440 px in the
  updated build, 54 automated tests.
- **Time:** about 5 hours for the brief, plus about 3.7 hours of optional extras
  (admin inbox, dark mode and Arabic, Docker hardening). See [Time spent](#time-spent).
- **Next steps:** see [What I would improve next](#what-i-would-improve-next).

## Approach

1. **Plan before code.** Fixed the scope, page structure, validation rules, API
   contract and performance budget first, so the build could follow a checklist.
2. **Mobile-first, content apart from markup.** Base styles target about 360 px and
   add columns at larger breakpoints. All copy lives in `src/content/site.ts`.
3. **Build in page order, deploy early.** Each section was finished and committed
   before the next one, and checks ran against the deployed site, not only locally.
4. **One set of validation rules.** `shared/validateLead.ts` runs in the browser for
   instant feedback and again on the server, so both always agree.
5. **Measure, then polish.** Lighthouse, axe and a scripted keyboard and form-state
   check (`npm run qa:browser`) back every quality claim in this README.
6. **Extras only after the brief was met.** The admin inbox, dark mode and Arabic
   were added on my own time, after the required test was complete.

## Features

Required by the brief:

- Mobile-first header, hero, services, social proof, FAQ, lead form and footer
- Shared browser/server validation with matching inline error messages
- Loading, success, server-validation, failure and timeout states
- A real `/api/lead` endpoint instead of a mock
- Keyboard-operable controls, visible focus styles and reduced-motion support
- A hero illustration of a client site, its results and a new enquiry, built in HTML and CSS
  instead of a stock photo, so it stays sharp, follows dark mode and mirrors in Arabic

Optional extras, beyond the brief:

- Leads saved to SQLite and reviewed in a password-protected admin inbox at `/admin`
- Light and dark themes, and prerendered English or Arabic (right-to-left) pages at `/` and `/ar/`
- Expandable service cards with animated sorting, drag/keyboard reordering and undo
- English and Arabic privacy notices, localized social metadata and home-screen icons
- Strict Content-Security-Policy, same-origin JSON only and per-client rate limiting
- One Docker container with a non-root user, read-only filesystem and health checks

## Technology

| Choice                       | Reason                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------- |
| Vite + React + TypeScript    | Small bundle, typed components and build-time prerendering, with no runtime SSR |
| Tailwind CSS Vite plugin     | Mobile-first utilities and centralized design tokens                            |
| Geist + IBM Plex Sans Arabic | Self-hosted fonts (Fontsource), served from our own origin                      |
| Phosphor Icons               | One consistent icon set; only the icons used end up in the bundle               |
| Shared `validateLead()`      | One validation contract for the form and API, with no schema dependency         |
| Node HTTP server             | Serves the production files and adapts the lead handler for a VPS               |
| Built-in `node:sqlite`       | Durable lead storage with no database server and no runtime npm package         |
| Docker multi-stage build     | Reproducible build with a small runtime containing no npm dependencies          |
| Caddy                        | Existing VPS reverse proxy, automatic HTTPS and response compression            |
| oxlint + Prettier + Vitest   | Consistent code quality and tests for validation and API behavior               |

**Why SQLite and not PostgreSQL:** I first planned PostgreSQL. For one small
container receiving a handful of leads, SQLite gives the same durability with no
database server to run, secure or back up separately. The storage sits behind one
module (`server/leadStore.ts`), so moving to PostgreSQL later only changes that file.

No UI kit, animation library, form library, state manager, analytics or third-party
runtime scripts are used. Motion combines CSS view timelines with targeted effects:
staggered cards, chart bars, animated statistics, magnetic calls to action, pointer
spotlights, morphing icons and interruptible service-card reordering. Pointer effects
only run on fine-pointer devices, and reduced-motion visitors get immediate content
and controls without the movement.

## Project structure

```text
api/lead.ts               lead validation and API response contract
server/index.ts           static file server, API adapter and health endpoint
server/leadStore.ts       SQLite lead storage (list, search, status, delete)
server/admin.ts           admin sign-in, sessions and /api/admin/* routes
shared/validateLead.ts    validation rules shared by browser and server
shared/leads.ts           stored lead type and statuses shared with the admin UI
index.html                landing page entry
admin.html                admin inbox entry, served at /admin
scripts/prerender.mjs     writes complete English and Arabic HTML at build time
src/entry-server.tsx      React server renderer used only during the build
src/
  components/             page sections and form controls
  content/site.ts         fictional copy and service options (English)
  content/site.ar.ts      the same copy in Arabic, checked against the English shape
  preferences/            theme and language store, and their toggle buttons
  hooks/useLeadForm.ts    form state, submission and focus management
  admin/                  admin inbox: sign-in, lead list and lead detail
tests/                    validator, API, server, store and admin tests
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

Vite serves the front end at `http://localhost:5173` and forwards `/api` calls to
`http://127.0.0.1:3000`, so run `npm start` alongside it when the form or the inbox
needs a server. In dev mode the inbox is at `http://localhost:5173/admin.html`.

To run the complete production application, including the API and the inbox:

```bash
npm run build
ADMIN_PASSWORD='choose-a-long-password' npm start
```

Open `http://localhost:3000` for the site and `http://localhost:3000/admin` for the
inbox. Leads are written to `data/leads.db`, which Git ignores.

### Configuration

| Variable         | Default             | Purpose                                                           |
| ---------------- | ------------------- | ----------------------------------------------------------------- |
| `ADMIN_PASSWORD` | unset               | Turns on `/admin`. Needs 12+ characters; unset keeps it disabled. |
| `DATA_DIR`       | `./data`            | Folder for `leads.db`. The Docker image sets `/app/data`.         |
| `LEAD_DB_PATH`   | `DATA_DIR/leads.db` | Exact database file; `:memory:` keeps leads only until restart.   |
| `TRUST_PROXY`    | unset               | `1` behind Caddy, so rate limits use the real client address.     |
| `PORT`           | `3000`              | HTTP port.                                                        |

### Docker

```bash
# .env next to compose.yaml (not committed)
ADMIN_PASSWORD=choose-a-long-password

docker compose up --build
```

The complete application is available at `http://localhost:3000`, with the inbox at
`/admin`. The container filesystem stays read-only; leads live on the `lead-data`
named volume, so they survive rebuilds and restarts. Stop it with
`docker compose down`. Adding `-v` also deletes every stored lead.

## Quality commands

| Command                   | Purpose                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| `npm run lint`            | Run oxlint                                                           |
| `npm run format:check`    | Check Prettier formatting                                            |
| `npm test`                | Run validator, API, server, store and admin tests                    |
| `npm run build`           | Type-check and build the browser and Node bundles                    |
| `npm run qa:api`          | Exercise the real lead handler over HTTP                             |
| `npm run qa:browser`      | Check responsive layout, axe and keyboard/form flows                 |
| `npm run qa:motion`       | Verify animation, counters and reduced-motion behavior               |
| `npm run qa:interactions` | Check sorting, dragging, undo, pointer effects and dark/RTL layouts  |
| `npm run qa:prerender`    | Check static HTML, localized metadata, hydration and no-JS rendering |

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
ADMIN_PASSWORD=<long random password for /admin>

docker compose -f compose.yaml -f compose.vps.yaml up -d --build
```

Leads are kept on the `lead-data` volume. To take a consistent backup while the
container runs:

```bash
docker compose exec web node -e \
  "new (require('node:sqlite').DatabaseSync)('/app/data/leads.db').exec(\"VACUUM INTO '/tmp/leads.db'\")"
docker compose cp web:/tmp/leads.db ./leads-backup.db
```

`compose.vps.yaml` joins the proxy network and sets `TRUST_PROXY=1`, so rate limiting
uses the client address Caddy puts in `X-Forwarded-For`. `deploy/Caddyfile` holds the
site block. The container runs as a non-root user with a read-only filesystem, no
Linux capabilities, memory, CPU and process limits, rotated logs and a health check
on `/healthz`.

## Themes and languages

Every page, including `/admin`, has a language button (English or العربية) and a
theme button (light or dark) in its header.

- **Dark mode** follows the operating system until the visitor picks a theme. Colours
  are role tokens in `src/index.css` (`surface`, `accent`, `on-ink` and so on) that
  change under the `.dark` class, so components never hard-code light-only colours.
- **Arabic** switches `<html lang="ar" dir="rtl">`. Layout uses logical properties
  (`ms-*`, `ps-*`, `start-*`, `text-start`), so the page mirrors without separate
  styles. Arabic text uses IBM Plex Sans Arabic, no letter-spacing and more line
  height. Arrows flip; numbers such as `+37%` keep their reading order.
- Both choices are saved in `localStorage` (`otopo-lang`, `otopo-theme`) and shared
  between open tabs. `public/prefs.js` applies them before the first paint, so there
  is no flash of the wrong theme or direction. It is a file, not inline script, so
  the strict Content-Security-Policy stays unchanged.
- English stays the default for new visitors and search engines.
- Translations are type-checked: `site.ar.ts` must have every key that `site.ts`
  has, and the admin strings must match their English set.
- Form values stay in English (for example `Product UX`), because the API validates
  and stores them that way. Both the form and the inbox show translated labels.
  Text that people type keeps its own direction, so an English message reads
  correctly inside the Arabic inbox.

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
echoed. Logs contain only a one-line summary without the message text.

Every valid lead is saved to SQLite with the status `new` before the `201` is sent. If
saving fails the visitor gets a `500` and keeps the entered values. A filled honeypot
still gets a `201` but is never stored. Leads are not emailed.

Demo addresses:

- `slow@example.com` waits three seconds to demonstrate the loading state.
- `fail@example.com` returns `500` to demonstrate error recovery.

## Admin inbox

![Admin inbox on desktop](docs/admin-desktop.png)

![Admin inbox in dark mode](docs/admin-desktop-dark.png)

Screenshots use fictional sample leads.

The live inbox is at https://otopo.ayoubboukyoud.tech/admin. Its password is shared
privately with the reviewers, because the inbox shows the name, email and message of
everyone who uses the form.

`/admin` is a second Vite entry (`admin.html`) built from the landing page's design
tokens. After signing in with `ADMIN_PASSWORD` you can:

- see every lead the form receives, newest first, with a count per status
- filter by **New**, **Contacted**, **Archived** or **All**, and search by name, email,
  company or message
- open a lead to read the full message and reply by email in one click
- move a lead between statuses, or delete it after a confirmation step
- export every lead as a CSV file (UTF-8, opens correctly in Excel)

The list refreshes every 30 seconds while the tab is visible and announces new leads
to screen readers. Loading, empty, error, disabled and signed-out states are handled.
On phones the list and the lead detail are shown one at a time.

<img src="docs/admin-mobile.png" alt="Admin inbox on a phone" width="320" />

### Admin security

- The inbox is **off** unless `ADMIN_PASSWORD` is set to 12 or more characters.
- The password is compared in constant time, and sign-in is limited to 10 attempts
  per 15 minutes per client.
- Signing in sets a random 256-bit token in an `HttpOnly`, `Secure`, `SameSite=Strict`
  cookie scoped to `/api/admin`. The server keeps only its SHA-256 hash in memory;
  sessions last 8 hours and a restart signs everyone out.
- Writes must be same-origin, and `POST`/`PATCH` must be JSON. Admin responses are
  `no-store` and `noindex`, `robots.txt` disallows `/admin`, and the inbox runs under
  the same Content-Security-Policy as the site.
- CSV cells that start with `=`, `+`, `-` or `@` are prefixed so spreadsheet apps do
  not run them as formulas.
- Browsers keep `Secure` cookies only on `https://` and `http://localhost`, so use
  HTTPS when the inbox is reached from another host.

### Admin API

Every route except `GET` and `POST /api/admin/session` needs the session cookie. It
returns `401` without one and `503` while the inbox is disabled.

| Method   | Path                   | Purpose                                                                             |
| -------- | ---------------------- | ----------------------------------------------------------------------------------- |
| `GET`    | `/api/admin/session`   | `{ enabled, authenticated }`                                                        |
| `POST`   | `/api/admin/session`   | Sign in with `{ "password": "…" }`; `401` if wrong, `429` if limited                |
| `DELETE` | `/api/admin/session`   | Sign out                                                                            |
| `GET`    | `/api/admin/leads`     | Leads and counts; optional `status` (`new`, `contacted`, `archived`, `all`) and `q` |
| `PATCH`  | `/api/admin/leads/:id` | `{ "status": "contacted" }`; `422` for an unknown status                            |
| `DELETE` | `/api/admin/leads/:id` | Delete a lead; `404` if it does not exist                                           |
| `GET`    | `/api/admin/leads.csv` | Download every lead as CSV                                                          |

## Accessibility and performance

Target: WCAG 2.2 AA.

- Semantic landmarks, one `h1`, ordered section headings and a skip link
- Visible focus rings and minimum 44 × 44 px interactive targets
- Real labels, required-field text and `aria-describedby` error associations
- Native FAQ buttons with `aria-expanded` and `aria-controls`
- Decorative icons hidden from assistive technology and reduced-motion support
- Responsive images, self-hosted fonts, no layout shift and no third-party requests

Verified with `npm run qa:browser` against the production server build, with the
Content-Security-Policy enforced:

- **0 axe violations** and no console errors at 320, 375, 768, 1024 and 1440 px
- **No horizontal overflow** at any tested width
- Keyboard skip link, FAQ, validation focus, loading, success, reset, server `422`
  and error recovery checks passed; after a failed send, focus stays on the button
- 54 unit, prerender, API, HTTP server, store and admin tests pass
- Every language and theme combination (English or Arabic, light or dark) on the
  site and the inbox: 0 axe violations and no horizontal overflow at 375 and 1440 px
- Admin inbox: 0 axe violations and no horizontal overflow at 375 and 1440 px, and
  stored leads survive a restart of the read-only production container

![axe results](docs/axe-results.png)

Lighthouse mobile on the live site (https://otopo.ayoubboukyoud.tech, Dec 19, 2026):

| Measure                  | Budget   | Result |
| ------------------------ | -------- | ------ |
| Performance              | ≥ 95     | 100    |
| Accessibility            | ≥ 95     | 100    |
| Best practices           | ≥ 95     | 100    |
| SEO                      | ≥ 95     | 100    |
| JavaScript, gzipped      | < 100 KB | 94 KB  |
| CSS, gzipped             | < 15 KB  | 10 KB  |
| Total first load         | < 300 KB | 135 KB |
| Largest Contentful Paint | < 2.5 s  | 1.7 s  |
| Cumulative Layout Shift  | < 0.05   | 0      |

[Full Lighthouse report](docs/lighthouse/mobile-report.html)

![Lighthouse mobile scores](docs/lighthouse/mobile-scores.png)

## Time spent

Approximate, from my own notes.

| Area                                                  | Hours   |
| ----------------------------------------------------- | ------- |
| Planning, project setup and first deploy              | 0.5     |
| Page sections (hero, services, proof, FAQ, footer)    | 1.5     |
| Lead form, validation and API                         | 1.5     |
| Responsive, accessibility and performance passes      | 1.0     |
| README                                                | 0.5     |
| **The brief (within the 5-hour limit)**               | **5.0** |
| Optional: admin inbox and lead storage                | 1.0     |
| Optional: dark mode and Arabic                        | 0.5     |
| Optional: Docker, VPS and security hardening          | 0.5     |
| Optional: motion and interaction polish               | 0.2     |
| Optional: prerendering, audit fixes and brand refresh | 1.5     |
| **Total, including extras**                           | **8.7** |

## What I would improve next

- Email the team when a lead arrives, through a transactional email provider
- Add named admin accounts and an activity log once more than one person uses the inbox
- Add Cloudflare Turnstile and a shared rate-limit store before accepting real submissions
- Run Playwright end-to-end tests in CI and add a real-device/screen-reader audit
- Add privacy-friendly analytics and A/B testing only if required by the project
- Add a headless CMS if editors need to maintain the copy without a code change

## Credits

- Icons: [Phosphor Icons](https://phosphoricons.com), MIT License
- Fonts: Geist and IBM Plex Sans Arabic, SIL Open Font License, via Fontsource
- All demonstration copy, statistics and testimonials are fictional
