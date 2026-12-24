# Architecture — Dhruv Fine Trip

**Last updated:** 2026-12-24 (Phase F: saving and the bookings admin exist; they switch on when the environment variables are set.)

## 1. System at a glance

```mermaid
flowchart LR
    browser["Browser: Next.js pages"] -- "GET pages" --> next["Next.js on Vercel"]
    browser -- "POST /api/requests" --> api["Route: checks origin, size, rate"]
    browser -. "at the same tap" .-> wa(["WhatsApp to the owner, prefilled"])
    api --> incoming["lib/incoming.js: checks, fare, lines"] --> pure["fare, cabs, cities, plan, request (pure)"]
    api --> store["lib/requests.js"]
    owner["Owner's browser"] --> admin["/admin pages, Server Actions, /api/admin/unseen"]
    admin --> session["lib/session.js + auth.js"]
    admin --> store --> db[("MongoDB: requests, rate_limits")]
```

| Part | Tech | Runs where | Port (dev / tests) |
|---|---|---|---|
| Website + API routes | Next.js 16 App Router, JavaScript, plain CSS | Vercel (Node runtime) | 3000 (user's dev) / 3100 (E2E) |
| Database | MongoDB Atlas free tier, official `mongodb` driver | Cloud | your own / throwaway mongod on 27018, db `dhruv_test` |
Content pages are static; pages that follow the calendar (month, offers) are rebuilt at most once an hour; `/cabs/search`, `/cabs/book`, `/cabs/review` and `/plan` are rendered per request because they read the address.

## 2. Folder structure

```
app/
  layout.js              fonts (Archivo, Mukta, icon subset in app/fonts), metadata, icon sprite
  (site)/                every public page, inside components/SiteShell.js (header, footer, tab bar):
  page.js                home
  cabs/                  page, daily, search (server: checks the address, prices the cars), book, review
  plan, sent             client parts live in components/Planner.js and SentPage.js
  packages, destinations list and [id] pages (static, unknown ids give 404)
  chardham, offers, fleet, about, help, contact, credits, not-found
  globals.css            tokens and all styles
  admin/                 login, (panel)/ list, one booking, add by hand; actions.js = everything the owner can change
  api/                   requests (visitors save), admin/unseen (count of unopened requests)
components/
  ui.js                  small pieces without state, used by server and client components
  Booker, CityPicker, FareCalculator, MonthPicks, PackageList, CarList, TripBar, QuestionForm, ShareButton   client
  BookingDetails, CabReview, Planner → ReviewPage → SentPage                                              client
lib/                     pure data and logic, unit tested
  business.js            phones, address, links (tel, wa.me, maps)
  content.js             places, monthly picks, questions, trip photos;  packages.js  packages and offers
  cities.js, cabs.js, fare.js   distances, cars and rates, trip checks and fares (browser and server)
  dates.js, format.js    Indian calendar dates, rupees and plurals
  request.js, plan.js    checks, the lines of a request, booking number, the WhatsApp message
  draft.js, send.js, showErrors.js   browser only: typed answers in sessionStorage, opening WhatsApp, form errors
  cabRequest.js          server only: reads the trip and car from the address or redirects
  db.js, requests.js, incoming.js, rateLimit.js, auth.js, session.js   server only;  adminView.js  admin words
public/img/              photos as <name>-640.webp and <name>-1400.webp
scripts/admin-hash.mjs   prints the scrypt hash of a password typed in the terminal
tests/
  *.test.js              node --test, pure lib
  integration/*.test.js  requests and rate limit against a real MongoDB (mongo.mjs)
  e2e/e2e-*.mjs          playwright-core with installed Edge: layout, booking, plan, launch, admin
  e2e/regress.sh         build → unit → integration → every E2E, one at a time
docs/                    PROJECT_PLAN.md, blueprint.html, ARCHITECTURE.md
```

## 3. Request / data flow: one request

```mermaid
sequenceDiagram
    participant U as Visitor
    participant P as Review page
    participant A as POST /api/requests
    participant D as MongoDB
    participant O as Owner (/admin open)
    U->>P: presses Book now
    P-->>U: WhatsApp opens, prefilled, with the booking number
    P->>A: { ref, kind, trip, car, details } (keepalive)
    A->>A: origin, size, readRequest(): checks, fare and lines again
    A->>D: insert (unique ref, never overwrites)
    A-->>P: 201
    P-->>U: /sent: "We have your booking"
    O->>D: every 30 s: how many are not opened?
    D-->>O: "You have a new booking", sound, count in the tab
```
If saving fails (no database, no network, 429), the thank you page says "Press send in WhatsApp" and tries again on the next load. Sending the same number twice saves it once.

## 4. Rules every layer follows

- **Thin routes, logic in `lib/`.** A route parses JSON, calls one lib function and maps the result to a status. `lib/fare.js`, `cities.js` and `cabs.js` have no I/O, so the browser shows exactly the fare the server will save.
- **Never trust the browser.** The server recomputes km and fare from `from`, `to`, `trip`, dates and `model`; any `fare` in the body is ignored. Model must exist in `lib/cabs.js`, cities in `lib/cities.js`.
- **Identity comes from the server only.** Admin = a valid signed cookie checked on the server in every admin page, Server Action and route (the layout alone is not enough: pages render beside it). There are no customer accounts; a customer cannot read any booking, including their own, after submitting.
- **Validation** by hand in `lib/incoming.js` (JavaScript project, no Zod): trimmed strings with max lengths, phone `^[6-9]\d{9}$`, ISO dates not in the past, return date not before the start, status from a whitelist.
- **Errors:** routes return `{ error }` or `{ errors: { field: message } }` with 400, 401, 404, 429 or 500. Stack traces and DB messages are logged on the server only.
- **Config:** `MONGODB_URI`, `MONGODB_DB` (optional), `ADMIN_PASSWORD_HASH` in `.env.local` (and Vercel env). Server only, never `NEXT_PUBLIC_*`. If one is missing, the API answers 503 with a plain message and the public site still works (WhatsApp and Call stay available).

- **Typed answers stay in the visitor's tab** (`sessionStorage`, gone when the tab closes). Nothing is sent anywhere until they press the button.
- **"Today" is the Indian date** (`lib/dates.js`), on the server and in the browser. Pages built ahead of time never print today's date in a form; the browser fills it in.
- **Copy never promises what the code does not do:** the thank you page says "We have your booking" only after the server saved it.

## 5. Data model

`requests`: `{ ref, kind (cab, plan, daily, question, manual), type (booking or lead), name, phone, about, date, total, groups (the lines the visitor saw), status (new, confirmed, done, cancelled), seen, finalFare, driver, memo, createdAt, updatedAt }`.
Indexes: `{ ref: 1 }` unique · `{ createdAt: -1 }`. Search is a plain text match; the collection is small.
`rate_limits`: `{ _id: "<action>:<ip>:<window>", count, expiresAt }`, TTL index on `expiresAt`.

**Next (F17, F18, F20):** the owner edits all content, so packages, cars, cities, places, picks, faqs, photos and settings move from `lib/` files into MongoDB, seeded from those files, and public pages read them through a cache that is renewed on save. After a request is saved the server also sends a web push to the owner's phone; a failed push never fails the booking. The working design is in `design/admin.html`.

## 6. Security decisions

| Topic | Decision |
|---|---|
| Admin auth | One owner password; only its scrypt hash in env (node:crypto, no dependency); compared with `timingSafeEqual` |
| Session | HMAC SHA-256 signed cookie with its end time, keyed with the password hash (a new password ends every session), httpOnly, Secure (production), SameSite=Strict, Path=/, 12 h |
| CSRF | SameSite=Strict cookie; Server Actions check the origin (Next.js), `/api/requests` checks it itself |
| Rate limits | MongoDB TTL counters: requests 10 per 10 min per IP, login 5 per 15 min per IP |
| Spam | Origin check, strict checks and rate limit. No honeypot: requests come from review pages |
| Admin pages | `robots: noindex`, not linked from the public site |
| Input | Max lengths everywhere, JSON body only, body size limit |
| Headers | `nosniff`, `Referrer-Policy`, `Permissions-Policy` in `next.config.mjs` |
| Privacy | Customer phone numbers are visible only in the admin panel |

## 7. Test strategy

| Level | Tool | Where | Runs against |
|---|---|---|---|
| Unit | `node --test` | `tests/*.test.js` | pure `lib/` (fare, cities, cabs, existing data) |
| Integration | `node --test` | `tests/integration/*.test.js` | throwaway mongod on 27018, removed after each run |
| Browser E2E | `playwright-core` + Edge | `tests/e2e/e2e-*.mjs` | `next start` on 3100 with `MONGODB_URI` pointing to the test db and a test-only admin hash |
| Regression | `tests/e2e/regress.sh` | — | build → unit → integration → each E2E, one at a time |

Multi-user rule for admin: the owner sees the booking; an outsider (no cookie, tampered cookie, expired cookie) gets the login page and 401 from every admin API. WhatsApp links are checked as URLs and never opened.

## 8. Deployment

Vercel, deployed by the user from GitHub. To switch on saving and the admin the user adds `MONGODB_URI`, `ADMIN_PASSWORD_HASH` in Vercel's environment settings and allows Vercel's IPs (or 0.0.0.0/0 with a strong DB password) in Atlas network access.
