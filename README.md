# Morrowline Studio — landing page

**Live:** Deployment pending; Vercel authentication is required · **Repo:** https://github.com/AyoubBoukyoud/otopo-project-test

A one-page, mobile-first site for a fictional digital agency, with a validated lead
form backed by a single serverless endpoint.

> Morrowline Studio is fictional. Every name, figure, testimonial and email address on
> the site is made up, and contact addresses use the reserved `example.com` domain.

![Desktop screenshot](docs/desktop.png)

## Run locally

Requires Node 22 or later (`.nvmrc` pins 24).

```bash
npm install
npx vercel dev     # site + /api/lead together on http://localhost:3000
npm run dev        # front end only (Vite), on http://localhost:5173
```

| Script                 | What it does                                           |
| ---------------------- | ------------------------------------------------------ |
| `npm test`             | Unit tests for the shared validator and the API        |
| `npm run lint`         | Lints with oxlint                                      |
| `npm run format:check` | Checks formatting with Prettier                        |
| `npm run build`        | Type-checks and builds the production bundle           |
| `npm run qa:api`       | Calls the real handler over HTTP for every status      |
| `npm run qa:browser`   | Responsive, axe and keyboard checks in headless Chrome |

`qa:browser` expects a running site (`BASE_URL`, default `http://127.0.0.1:5173`) and a
Chromium binary (`CHROME_PATH`, default `/usr/bin/chromium`).

CI runs lint, format check, tests and build on every push and pull request.

## Approach

- **Plan first, then build in page order.** Header and layout shell, then hero,
  services, social proof, FAQ and finally the form and API. The repository history
  uses small Conventional Commits on feature branches.
- **Mobile-first.** Base styles target about 360 px; `md`, `lg` and `xl` add columns.
- **Content apart from markup.** All copy lives in `src/content/site.ts`, so copy edits
  never touch JSX.
- **One source of truth for validation.** `shared/validateLead.ts` runs in the browser
  for speed and on the server for safety, so both always show the same messages.
- **Measure, don't guess.** Every quality claim below comes from a script or report in
  this repo.

## Tech decisions

| Choice                        | Why                                                                                        | Trade-off                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Vite + React + TypeScript     | Fast dev server, small bundle; one static page needs no SSR or router                      | React is most of the JS budget                       |
| Tailwind CSS (Vite plugin)    | Mobile-first utilities, unused classes dropped, design tokens in one `@theme` block        | Long class lists in JSX                              |
| One Vercel function           | Same repo, same deploy, one URL, no server to run                                          | Tied to Vercel's request/response shape              |
| Hand-written `validateLead()` | Six fields, zero dependencies, shared by client and server                                 | No schema library conveniences                       |
| Inline SVG + one raster image | Icons cost no requests; the photo shows the image pipeline (AVIF/WebP, 3 widths, `srcset`) | Image variants are generated once, not at build time |
| System font stack             | No font request, no layout shift                                                           | Less typographic personality                         |
| oxlint + Prettier + Vitest    | Fast lint, clean diffs, tests on the one piece of logic both sides share                   | —                                                    |

Not used, on purpose: UI kits, animation libraries, form libraries and state managers.
Each would add weight to solve a problem this page does not have.

## Project structure

```
api/lead.ts              POST /api/lead: server-side validation
shared/validateLead.ts   rules used by the form and the API
src/
  components/            one file per section, plus FormField and Logo
  content/site.ts        all fictional copy
  hooks/useLeadForm.ts   form state, validation and submit
  assets/                hero photo as AVIF + WebP at 480/960/1440 px
tests/                   validator and API unit tests
scripts/qa/              HTTP and browser QA scripts
docs/                    screenshots and audit evidence
```

## Form and API

| Field   | Required | Rule                                                                 |
| ------- | -------- | -------------------------------------------------------------------- |
| Name    | Yes      | 2–80 characters after trimming                                       |
| Email   | Yes      | Basic address pattern, 254 characters max                            |
| Company | No       | 100 characters max                                                   |
| Service | Yes      | One of the four services or "Not sure yet"                           |
| Budget  | Yes      | One of four ranges                                                   |
| Message | Yes      | 20–1,000 characters, with a live counter                             |
| website | Honeypot | Must be empty; if filled, the server fakes success and keeps nothing |

The form checks each field on blur, then on every change after the first submit. On
submit errors it shows them inline, focuses the first invalid field and announces the
count in a live region. While sending, the button shows "Sending…", the form is
`aria-busy` and the request is aborted after 10 s. On success a thank-you panel takes
focus; on a server or network error a banner offers "Try again" and keeps what was typed.

`POST /api/lead` responses:

| Status | When                                | Body                                               |
| ------ | ----------------------------------- | -------------------------------------------------- |
| 201    | Valid lead, or the honeypot was hit | `{ "ok": true, "id": "lead_…" }`                   |
| 400    | Body is not valid JSON              | `{ "ok": false, "error": "Invalid JSON" }`         |
| 405    | Not a POST (sends `Allow: POST`)    | `{ "ok": false, "error": "Method not allowed" }`   |
| 413    | Body over 10 KB                     | `{ "ok": false, "error": "Payload too large" }`    |
| 422    | Validation failed                   | `{ "ok": false, "errors": { "email": "…" } }`      |
| 500    | Unexpected failure                  | `{ "ok": false, "error": "Something went wrong" }` |

The server trims input, ignores unknown keys and never echoes raw input. It logs a
one-line summary without the message text. **Leads are not stored or emailed.**

**Demo triggers** to see every state on the live site:

- `fail@example.com` makes the server return 500 (error state).
- `slow@example.com` makes the server wait 3 s (loading state).

## Accessibility

Target: WCAG 2.2 AA.

- Skip link first, then `header`, `nav`, `main` and `footer` landmarks; `lang="en"`.
- One `h1`, an `h2` per section, `h3` for cards and questions.
- Visible `:focus-visible` rings on every control; tap targets of at least 44 × 44 px.
- Every input has a visible label, text marks required fields, and errors are linked
  with `aria-describedby` and pair an icon with text.
- The FAQ uses native buttons with `aria-expanded` and `aria-controls`.
- Decorative SVGs are `aria-hidden`; `prefers-reduced-motion` is respected.

Results from `npm run qa:browser` on the production build
([raw results](docs/qa-results.json)):

- **0 axe violations** at 320, 375, 768, 1024 and 1440 px, and no horizontal scroll.
- Keyboard: skip link, FAQ toggles, inline errors with focus on the first invalid
  field, loading, success, server 422 mapping and error banner all pass.

![axe results](docs/axe-results.png)

## Performance

Lighthouse, mobile, production build ([full report](docs/lighthouse/mobile-report.html)):

| Measure                  | Budget   | Actual |
| ------------------------ | -------- | ------ |
| Performance              | ≥ 95     | 100    |
| Accessibility            | ≥ 95     | 100    |
| Best practices           | ≥ 95     | 100    |
| SEO                      | ≥ 95     | 100    |
| JavaScript (gzipped)     | < 100 KB | 77 KB  |
| CSS (gzipped)            | < 15 KB  | 7 KB   |
| Total first load         | < 300 KB | 106 KB |
| Largest Contentful Paint | < 2.5 s  | 1.5 s  |
| Cumulative Layout Shift  | < 0.05   | 0      |

![Lighthouse mobile scores](docs/lighthouse/mobile-scores.png)

These were measured locally; they will be re-run on the live URL after deployment.

## Time spent

| Area                                                  | Hours   |
| ----------------------------------------------------- | ------- |
| Build, local QA and documentation (14:41–15:14 UTC)   | 0.6     |
| Final verification and release prep (16:15–16:20 UTC) | 0.1     |
| **Total tracked time**                                | **0.7** |

Times are based on commit and command timestamps, rounded to the nearest 0.1 hour.
Untracked gaps are excluded. Live deployment and live-device QA remain to be timed.

## What I'd improve next

- Store leads (Postgres or a CRM webhook) and send an email notification
- Bot protection (Cloudflare Turnstile) and rate limiting on `/api/lead`
- Playwright end-to-end tests in CI, including the keyboard paths
- Analytics and A/B tests on the hero copy and CTA
- A headless CMS for copy, translations and a dark mode

## Credits

- Hero photo: [Unsplash](https://images.unsplash.com/photo-1497366754035-f200968a6e72) (Unsplash License),
  resized and converted to AVIF/WebP with `sharp`.
- Icons are hand-drawn inline SVG.
