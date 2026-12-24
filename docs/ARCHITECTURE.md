# Architecture — Dhruv Fine Trip

**Last updated:** 2026-12-24 (Phase G: the new design is the main site. Parts marked *(F)* do not exist until their step is done.)

## 1. System at a glance

```mermaid
flowchart LR
    browser["Browser – Next.js pages"] -- "GET pages (static)" --> next["Next.js on Vercel"]
    browser -- "POST /api/bookings (F)" --> book_api["Route: /api/bookings"]
    admin_b["Owner's browser"] -- "login, cookie (F)" --> admin_api["Routes: /api/admin/*"]
    book_api --> book_lib["lib/bookings.js – validate, fare, save"]
    book_lib --> fare_lib["lib/fare.js + cities.js + cabs.js (pure)"]
    admin_api --> auth_lib["lib/auth.js – password + signed cookie"]
    admin_api --> book_lib
    book_lib --> db[("MongoDB Atlas: bookings, rate_limits")]
    browser -.-> wa(["wa.me link to owner, tel: links"])
```

| Part | Tech | Runs where | Port (dev / tests) |
|---|---|---|---|
| Website + API routes | Next.js 16 App Router, JavaScript, plain CSS | Vercel (Node runtime) | 3000 (user's dev) / 3100 (E2E) |
| Database *(F)* | MongoDB Atlas free tier, official `mongodb` driver | Cloud | — / local Docker `mongo` on 27018, db `dhruv_test` |
Today no API route exists: every booking and request leaves the browser as a prefilled WhatsApp link. Content pages are static; pages that follow the calendar (month, offers) are rebuilt at most once an hour; `/cabs/search`, `/cabs/book`, `/cabs/review` and `/plan` are rendered per request because they read the address.

## 2. Folder structure

```
app/
  layout.js              fonts (Archivo, Mukta, icon subset in app/fonts), metadata, Header, Footer, TabBar
  page.js                home
  cabs/                  page, daily, search (server: checks the address, prices the cars), book, review
  plan, sent             client parts live in components/Planner.js and SentPage.js
  packages, destinations list and [id] pages (static, unknown ids give 404)
  chardham, offers, fleet, about, help, contact, credits, not-found
  globals.css            tokens and all styles
  admin/, api/           (F) owner pages and routes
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
  db.js, bookings.js, auth.js, rateLimit.js   (F)
public/img/              photos as <name>-640.webp and <name>-1400.webp
scripts/admin-hash.mjs   (F) prints the scrypt hash of a password typed in the terminal
tests/
  *.test.js              node --test, pure lib
  integration/*.test.js  (F) lib/bookings, auth, rate limit against the Docker test db
  e2e/e2e-*.mjs          playwright-core with installed Edge: layout, booking, plan; e2e-admin.mjs (F)
  e2e/regress.sh         build → unit → integration → every E2E, one at a time
docs/                    PROJECT_PLAN.md, blueprint.html, ARCHITECTURE.md
```

## 3. Request / data flow: one cab booking *(F)*

```mermaid
sequenceDiagram
    participant U as Visitor
    participant P as /cabs/review (browser)
    participant A as POST /api/bookings
    participant L as lib/bookings.js
    participant D as MongoDB
    U->>P: From, To, date → picks Innova Crysta, fills name, phone, pickup
    Note over P: fare shown from lib/fare.js (same code as the server)
    P->>A: { from, to, trip, date, model, name, phone, pickupAddress, website:"" }
    A->>L: rateLimit(ip) → validate → quote() again on the server
    L->>D: insert { ref, …, fare, status:"new", createdAt }
    D-->>L: ok (unique ref; retry once on a clash)
    L-->>A: { ref, whatsappUrl }
    A-->>P: 201
    P-->>U: "Booking DFT-7K3QPA received" + WhatsApp opens to the owner
```

Owner side: `/admin` (server component) → `requireAdmin()` reads and verifies the cookie → `listBookings()` → table. Status change: PATCH `/api/admin/bookings/[ref]` → `requireAdmin()` → `setStatus()`.

## 4. Rules every layer follows

- **Thin routes, logic in `lib/`.** A route parses JSON, calls one lib function and maps the result to a status. `lib/fare.js`, `cities.js` and `cabs.js` have no I/O, so the browser shows exactly the fare the server will save.
- **Never trust the browser.** The server recomputes km and fare from `from`, `to`, `trip`, dates and `model`; any `fare` in the body is ignored. Model must exist in `lib/cabs.js`, cities in `lib/cities.js`.
- **Identity comes from the server only.** Admin = a valid signed cookie checked on the server in every admin page and API. There are no customer accounts; a customer cannot read any booking, including their own, after submitting.
- **Validation** by hand in `lib/bookings.js` (JavaScript project, no Zod): trimmed strings with max lengths, phone `^[6-9]\d{9}$`, ISO dates not in the past, return date not before the start, status from a whitelist.
- **Errors:** routes return `{ error }` or `{ errors: { field: message } }` with 400, 401, 404, 429 or 500. Stack traces and DB messages are logged on the server only.
- **Config:** `MONGODB_URI`, `MONGODB_DB`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` in `.env.local` (and Vercel env). Server only, never `NEXT_PUBLIC_*`. If one is missing, the API answers 503 with a plain message and the public site still works (WhatsApp and Call stay available).

- **Typed answers stay in the visitor's tab** (`sessionStorage`, gone when the tab closes). Nothing is sent anywhere until they press the button.
- **"Today" is the Indian date** (`lib/dates.js`), on the server and in the browser. Pages built ahead of time never print today's date in a form; the browser fills it in.
- **Copy never promises what the code does not do:** the thank you page says "press send in WhatsApp" until bookings are saved (F6).

## 5. Data model *(F)*

`bookings`: `{ ref, from, to, trip, date, returnDate, time, category, model, km, fare, fareBreakdown, demoFare, name, phone, pickupAddress, status, createdAt, updatedAt }`.
Indexes: `{ ref: 1 }` unique · `{ status: 1, createdAt: -1 }` (admin list and filter) · `{ phone: 1 }` (admin search).
`rate_limits`: `{ _id: "<action>:<ip>", count, expiresAt }`, TTL index on `expiresAt`.

**Planned change (2026-12-24, F17 to F20, waits for approval):** the owner edits all content, so packages, cars, cities, pairs, places, picks, faqs, photos and settings move from `lib/` files into MongoDB, seeded from those files. One CRUD route `/api/admin/content/[name]` (name from a fixed list, a validator per collection) sits behind `requireAdmin()`. Public pages read through a cached function that is revalidated on save. `bookings` also gets `kind` (cab, trip plan, question), `groups` (the lines shown and sent on WhatsApp), `finalFare`, `driver` and `memo`, plus `type` (booking or lead) and `seen` (false until the owner opens it). After a request is saved, the server sends a web push to the owner's subscribed devices (F20, keys in server env); a failed push never fails the booking. A request is always saved first; WhatsApp is the second step, so a lead is kept even if the visitor never presses Send. The working design is in `design/admin.html` (browser storage only, no security).

## 6. Security decisions

| Topic | Decision |
|---|---|
| Admin auth | One owner password; only its scrypt hash in env (node:crypto, no dependency); compared with `timingSafeEqual` |
| Session | HMAC SHA-256 signed cookie `{ exp }`, httpOnly, Secure (production), SameSite=Strict, Path=/, 12 h |
| CSRF | SameSite=Strict cookie + admin APIs accept JSON only and check the Origin header |
| Rate limits | MongoDB TTL counters: bookings 5 per 10 min per IP, login 5 per 15 min per IP |
| Spam | Honeypot field `website` on booking create (silently accepted, not saved) |
| Admin pages | `robots: noindex`, not linked from the public site |
| Input | Max lengths everywhere, JSON body only, body size limit |
| Headers | `nosniff`, `Referrer-Policy`, `Permissions-Policy` in `next.config.mjs` |
| Privacy | Customer phone numbers are visible only in the admin panel |

## 7. Test strategy

| Level | Tool | Where | Runs against |
|---|---|---|---|
| Unit | `node --test` | `tests/*.test.js` | pure `lib/` (fare, cities, cabs, existing data) |
| Integration *(F)* | `node --test` | `tests/integration/*.test.js` | Docker `mongo` on 27018, db `dhruv_test`, dropped after each run |
| Browser E2E | `playwright-core` + Edge | `tests/e2e/e2e-*.mjs` | `next start` on 3100 with `MONGODB_URI` pointing to the test db and a test-only admin hash |
| Regression | `tests/e2e/regress.sh` | — | build → unit → integration → each E2E, one at a time |

Multi-user rule for admin: the owner sees the booking; an outsider (no cookie, tampered cookie, expired cookie) gets the login page and 401 from every admin API. WhatsApp links are checked as URLs and never opened.

## 8. Deployment

Vercel, deployed by the user from GitHub. After Phase F the user adds `MONGODB_URI`, `MONGODB_DB`, `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` in Vercel's environment settings and allows Vercel's IPs (or 0.0.0.0/0 with a strong DB password) in Atlas network access.
