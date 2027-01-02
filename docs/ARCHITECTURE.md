# Architecture — Dhruv Fine Trip

**Last updated:** 2026-12-24 (Phase F: bookings, the admin and all website content are in MongoDB.)

## 1. System at a glance

```mermaid
flowchart LR
    browser["Browser: Next.js pages"] -- "GET pages" --> next["Next.js on Cloudflare Workers"]
    browser -- "POST /api/requests" --> api["Route: checks origin, size, rate"]
    browser -. "at the same tap" .-> wa(["WhatsApp to the owner, prefilled"])
    api --> incoming["lib/incoming.js: checks, fare, lines"] --> pure["fare, plan, request (pure)"]
    api --> store["lib/requests.js"]
    owner["Owner's browser"] --> admin["/admin pages, Server Actions, /api/admin/unseen"]
    admin --> session["lib/session.js + auth.js"]
    admin --> store --> db[("MongoDB: requests, rate_limits, content")]
    admin -- "save" --> sets["lib/contentSets.js: checks"] --> cstore["lib/content.js"] --> db
    next --> site["lib/getSite.js: cached until a save"] --> cstore
```

| Part | Tech | Runs where | Port (dev / tests) |
|---|---|---|---|
| Website + API routes | Next.js 16 App Router, JavaScript, plain CSS | Cloudflare Workers, through OpenNext | 3000 (user's dev) / 3100 (E2E) |
| Database | MongoDB Atlas free tier, official `mongodb` driver | Cloud | your own / throwaway mongod on 27018, db `dhruv_test_<pid>` |

Content pages are static; pages that follow the calendar (month, offers) are rebuilt at most once an hour; `/cabs/search`, `/cabs/book`, `/cabs/review` and `/plan` are static too: the browser reads the address (`lib/useAddress.js`), prices the trip with the same `lib/fare.js`, and the server works the fare out again on every booking. Only the admin and the API run for every visit.

## 2. Folder structure

```
app/
  layout.js              fonts (Archivo, Mukta, icon subset in app/fonts), metadata, icon sprite
  (site)/                every public page, inside components/SiteShell.js (header, footer, tab bar):
  page.js                home
  cabs/                  page, daily, search, book, review (parts in components/CabPages.js, inside CabFrame.js, which brings the newest rates)
  plan, sent             client parts live in components/Planner.js and SentPage.js
  packages, destinations list and [id] pages (static, unknown ids give 404)
  chardham, offers, fleet, about, help, contact, not-found
  globals.css            tokens and all styles
  admin/                 login, (panel)/ list, bookings, content/[set] list and content/[set]/[id] form
                         actions.js = bookings and login, contentActions.js = website content, photoActions.js = photo upload and delete
  photos/[file]          the same for `next dev`; live, worker.js answers
  api/                   requests (visitors save), admin/unseen (count of unopened requests)
components/
  ui.js                  small pieces without state, used by server and client components
  SiteContent.js         gives the owner's content to client components (useSite); contact.js  phone, WhatsApp, demo tag
  admin/                 AdminNav, ItemForm (any set), PhotoField, RowActions, DeleteItem, and the booking parts
  Booker, CityPicker, FareCalculator, MonthPicks, PackageList, CarList, TripBar, QuestionForm, ShareButton   client
  BookingDetails, CabReview, Planner → ReviewPage → SentPage                                              client
lib/                     pure data and logic, unit tested
  business.js            the name, and how tel and wa.me links are built
  catalog.js             makeCatalog(content): cities, cars, packages and places with their lookups; hides hidden items
  startContent.js        first copy of all content;  photos.js  names of the photos in public/img
  contentSets.js         every set the owner edits: fields, checks, what would break the website
  content.js, getSite.js server only: content in MongoDB, and the cached catalog for pages
  fare.js                trip checks and fares; takes the catalog first, like request.js and plan.js
  dates.js, format.js    Indian calendar dates, rupees and plurals
  request.js, plan.js    checks, the lines of a request, booking number, the WhatsApp message
  draft.js, send.js, showErrors.js   browser only: typed answers in sessionStorage, opening WhatsApp, form errors
  cabRequest.js          server only: reads the trip and car from the address or redirects
  db.js, requests.js, incoming.js, rateLimit.js, auth.js, session.js   server only;  adminView.js  admin words
public/img/              photos as <name>-640.webp and <name>-1400.webp
scripts/                 admin-hash.mjs (password hash), content-seed.mjs (fills missing sets, never overwrites)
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

- **Thin routes, logic in `lib/`.** A route parses JSON, calls one lib function and maps the result to a status. `lib/fare.js` and `catalog.js` have no I/O, so the browser shows exactly the fare the server will save.
- **Never trust the browser.** The server recomputes km and fare from `from`, `to`, `trip`, dates and `model`; any `fare` in the body is ignored. The car and the cities must be in the owner's content.
- **Identity comes from the server only.** Admin = a valid signed cookie checked on the server in every admin page, Server Action and route (the layout alone is not enough: pages render beside it). There are no customer accounts; a customer cannot read any booking, including their own, after submitting.
- **Validation** by hand in `lib/incoming.js` (JavaScript project, no Zod): trimmed strings with max lengths, phone `^[6-9]\d{9}$`, ISO dates not in the past, return date not before the start, status from a whitelist.
- **Errors:** routes return `{ error }` or `{ errors: { field: message } }` with 400, 401, 404, 429 or 500. Stack traces and DB messages are logged on the server only.
- **Config:** `MONGODB_URI`, `MONGODB_DB` (optional), `ADMIN_PASSWORD_HASH` in `.env.local` (and at the host). Server only, never `NEXT_PUBLIC_*`. The live address is in `lib/site.js`. If one is missing, the API answers 503 with a plain message and the public site still works (WhatsApp and Call stay available).

- **Typed answers stay in the visitor's tab** (`sessionStorage`, gone when the tab closes). Nothing is sent anywhere until they press the button.
- **"Today" is the Indian date** (`lib/dates.js`), on the server and in the browser. Pages built ahead of time never print today's date in a form; the browser fills it in.
- **Copy never promises what the code does not do:** the thank you page says "We have your booking" only after the server saved it.

## 5. Data model

`requests`: `{ ref, kind (cab, plan, daily, question, manual), type (booking or lead), name, phone, about, date, total, groups (the lines the visitor saw), status (new, confirmed, done, cancelled), seen, finalFare, driver, memo, createdAt, updatedAt }`.
Indexes: `{ ref: 1 }` unique · `{ createdAt: -1 }`. Search is a plain text match; the collection is small.
`rate_limits`: `{ _id: "<action>:<ip>:<window>", count, expiresAt }`, TTL index on `expiresAt`.

`content`: one document per set, `{ _id: 'packages', v, items, updatedAt }`. Sets: packages, cars, cities, pairs, places, picks, reviews, photos, faqs (lists, in the order shown; `hidden: true` keeps an item off the website) and settings (one object). A set is small and always read whole, so no index is needed. `v` rises with every save; a save against an old `v` starts again from the newest items.

**How content reaches a page:** `getSite()` reads all sets once and keeps them (`unstable_cache`, tag `content`, one hour at most). A save calls `updateTag('content')`, so every page is made again at its next visit. Client components get the visible part from `SiteContent`. Without `MONGODB_URI` the website shows `lib/startContent.js`. `next build` reads the database too: if it does not answer, the build fails and the old site stays live.

**Uploaded photos (F18):** the browser draws the chosen photo again as two JPEGs, 640 and 1400 px wide and together under the 1 MB limit of a Server Action, which also drops the GPS data. `uploadPhoto` checks the login, size and first bytes, and `lib/photoStore.js` puts them in a private Cloudflare R2 bucket, bound to the Worker, so there are no keys. `worker.js` shows them with a one year browser cache, so the bucket needs no public address or own domain. The list is one more `content` document, `uploads`: `[{ pic: 'up-<uuid>' }]`; `photoSrc` in `lib/photos.js` turns `pic` into an address. A photo in use, even by a hidden item, cannot be deleted. The first photos stay in `public/img`.

**Next (F20):** After a request is saved the server also sends a web push to the owner's phone; a failed push never fails the booking.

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
| Website content | Only fields named in `lib/contentSets.js` are saved; choices and photos must be ones we offer; social links must be https; text is escaped by React and in the JSON-LD script |
| Headers | `nosniff`, `Referrer-Policy`, `Permissions-Policy` in `next.config.mjs` |
| Privacy | Customer phone numbers are visible only in the admin panel |

## 7. Test strategy

| Level | Tool | Where | Runs against |
|---|---|---|---|
| Unit | `node --test` | `tests/*.test.js` | pure `lib/` (fares, requests, content checks) |
| Integration | `node --test` | `tests/integration/*.test.js` | throwaway mongod on 27018, removed after each run |
| Browser E2E | `playwright-core` + Edge | `tests/e2e/e2e-*.mjs` | the built Worker in Cloudflare's local engine on 3100, with the test db, local R2 and D1, and a test-only admin hash |
| Regression | `tests/e2e/regress.sh` | — | build (against a throwaway database) → unit → integration → each E2E, one at a time, each with a fresh copy of the built pages |

Multi-user rule for admin: the owner sees the booking; an outsider (no cookie, tampered cookie, expired cookie) gets the login page and 401 from every admin API. WhatsApp links are checked as URLs and never opened.

Words and photos that belong to a page itself are listed once in `lib/pageTexts.js`, each with its first value. The admin's "Page text and photos" builds one form for each page from it, pages read them with `textOf('about')`, and a text added there later shows its first value until the owner saves that page.

## 8. Deployment

Cloudflare Workers, from `main` (user, 2026-12-31). Vercel was removed on 2027-01-01.

- `npx opennextjs-cloudflare build` turns the Next.js build into a Worker, `npx opennextjs-cloudflare deploy` sends it. `worker.js` is what runs: it answers `/photos/` itself and gives the rest to Next.js.
- Every push to `main` is built and deployed by Cloudflare (Workers & Pages > dhruv-fine-trip > Settings > Build). Build command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy`, build variable `MONGODB_URI` (secret), previews of other branches off. Its API token needs D1 Edit on top of the rights it starts with.
- The domain is `dhruvfinetrip.com`, bought from Cloudflare on 2027-01-01 and joined through `routes` in `wrangler.jsonc`. `worker.js` sends visits to www, http and the first workers.dev address there.
- Found by search engines and AI: `lib/routes.js` makes the page of every route from the owner's cities and rates, `lib/schema.js` the schema.org data (business on every page, routes, tours, questions, breadcrumbs). Both leave fares out while the setting "demo" is on.
- `wrangler.jsonc` names what it uses: R2 `dhruv-photos` (uploads) and `dhruv-cache` (finished pages), D1 `dhruv-tags` (what a save made old), a Durable Object that makes hour old pages again.
- Secrets `MONGODB_URI`, `ADMIN_PASSWORD_HASH` and `RESEND_API_KEY` are set in Cloudflare for the Worker; the build needs `MONGODB_URI` too. Atlas must allow connections from everywhere, because Workers have no fixed address.
- A request cannot use a database connection that another request opened, and opening one takes more than a second. So one Durable Object, `Database` in `worker.js`, keeps the connection and does all database work. Pages and actions call it through `lib/store.js`; `lib/work.js` lists what it can do. A new database function goes into both. It may run all day on the free plan (about 11,000 of 13,000 GB-s), so never add a second object that stays awake.
- Running the whole Worker in Mumbai (`placement`) was tried: the database got faster but every public page slower, because finished pages are kept near Singapore.
- Links to `/cabs/search` use `prefetch={false}` because a page can hold dozens of them, links inside the admin because each admin page is made for every visit.
- `lib/mail.js` emails every new request to the address in the settings, after the visitor has the answer. A failed email is only logged; the booking is already saved. The sender is `bookings@dhruvfinetrip.com`; the domain is verified in Resend, so the owner can change the email in the admin. Nobody reads that address.
- Free plan: 10 ms of CPU time per request. Measured live: finished pages mostly 5 to 30 ms, pages made per visit (now only the admin) 20 to 200 ms and more on a cold start, none stopped so far. Cloudflare allows rare overruns and stops a Worker that is over often (error 1102). Watch "Exceeded CPU limit" in the dashboard; the $5 a month plan removes the limit.
