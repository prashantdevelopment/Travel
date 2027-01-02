# Project Plan — Dhruv Fine Trip

**Status:** Live on Cloudflare (dhruvfinetrip.com), bookings and all content edited in the admin · **Last updated:** 2027-01-02 · **Next step:** F20

> How to use this file: it is the single source of truth for what gets built and in which order.
> Work happens **one step at a time**: pick the next `todo` → build only that → test (skill `regression-testing`) → cleanup → mark `done` with notes → the user commits.
> If the plan changes, update this file (and `docs/blueprint.html`, `docs/ARCHITECTURE.md`) first, then code.

## 1. Overview

- **What:** a website for Dhruv Fine Trip, a small taxi service in Zirakpur (Mohali, Punjab): home page, packages, and (Phase F, 2026-12-10) a RedBus style cab booking flow (From, To, date → cars → models → fare → details) with bookings saved in MongoDB and an owner admin panel. A browser voice assistant is planned later (Phase C).
- **For whom:** travellers on Chandigarh ⇄ Delhi, Himachal Pradesh and Chardham Yatra routes, plus daily pick-and-drop customers. Most of them are on mobile.
- **Primary goal / CTA:** a booking request. The visitor searches a route and picks a car, or taps **Call** or **WhatsApp**. Every booking is saved for the admin panel and ends as a pre-filled WhatsApp message to the owner.
- **Stack:** Next.js (App Router) in **JavaScript**, with no TypeScript. Styling is plain CSS with variables, so there is no Tailwind or UI library. Backend: Next.js route handlers + the official `mongodb` driver (MongoDB Atlas free tier); no Express, no Mongoose. Voice (Phase C) uses the browser **Web Speech API** for speech-to-text and text-to-speech. It is free and needs no API key.
- **Deadline:** none given.
- **Ground rules:** ponytail by default, which means no new dependency unless a step needs one. API routes stay thin and the logic lives in `lib/`. The user makes every commit.
- **Architecture:** see `docs/ARCHITECTURE.md`

### Business data (from the client's WhatsApp card)
| Field | Value |
|---|---|
| Name | Dhruv Fine Trip |
| Fleet | Toyota Innova Crysta (7+1) · New Maruti Ertiga (6+1) · Toyota Etios (4+1) · Swift Dzire (4+1) · Tempo Traveller |
| Services | One-way taxi · Chandigarh–Delhi–Chandigarh · Himachal Pradesh · Daily pick & drop · Chardham Yatra · all routes |
| Address | 65 Phase-1, Ravindra Enclave, Baltana, Zirakpur, Dist. SAS Nagar (Mohali), Punjab |
| Phones | 7310224488 · 9621110066 |

## 2. Sitemap

```mermaid
flowchart TD
    home["Home /"] --> cabs["/cabs, /cabs/daily and a page for every route"]
    home --> plan["/plan: 4 steps and a review"]
    home --> packages["/packages"] --> pkg["/packages/id"] --> plan
    home --> places["/destinations"] --> place["/destinations/id"]
    home --> yatra["/chardham"] --> plan
    home --> info["/fleet, /about, /help, /contact, /offers"]
    cabs --> search["/cabs/search: cars and fares"]
    place --> search
    search --> book["/cabs/book: details"] --> review["/cabs/review"] --> sent["/sent"]
    plan --> sent
    info --> sent
    admin_login["/admin/login (F)"] --> admin["/admin (F)"] --> admin_detail["/admin/bookings/ref (F)"]
    review -.-> api_book["POST /api/bookings (F)"]
```

The admin pages are not linked from the public site and carry `noindex`.

## 3. Pages and sections

### Public pages (Phase G, 2026-12-24)
| Page | Sections | Main action |
|---|---|---|
| `/` | Hero with the booking box (One way, Round trip, Full trip, Daily), services, route stones, tour packages, where to go by month, planner, Chardham, fare calculator, how it works, trip photos, questions | Search cabs |
| `/cabs`, `/cabs/daily` | Booking box, routes and fares, calculator | Search cabs |
| `/cabs/search?from&to&trip&date&returnDate` | Trip bar with Edit, cars by type with fares; unknown routes ask on WhatsApp | Select |
| `/cabs/book`, `/cabs/review`, `/sent` | Details, check, thank you with the booking number | Continue, Book now |
| `/plan?step&package` | Places or package, dates and people, car and stay, budget and contact, review | Send my request |
| `/packages`, `/packages/[id]` | Filter, cards; one package with route or day plan, price, share | Book this trip |
| `/destinations`, `/destinations/[id]`, `/chardham` | Facts, what to see, fares, related trips | See cars, Get the fare |
| `/fleet`, `/offers`, `/about`, `/help`, `/contact` | Offers is linked only while the owner runs one | |

### Admin (new, Phase F)
| Page | Purpose | Notes |
|---|---|---|
| `/admin/login` | Owner password | rate limited, generic error message |
| `/admin` | Bookings, newest first; filter by status; search by phone or ref | status counts on top |
| `/admin/bookings/[ref]` | Full booking, change status, call or WhatsApp the customer | status: New, Confirmed, Completed, Cancelled |

## 4. Section interlink map

```mermaid
flowchart LR
    box["Booking box: One way, Round trip"] --> search["/cabs/search"]
    full["Booking box: Full trip"] --> plan["/plan step 2, filled in"]
    daily["Booking box: Daily"] --> sent["/sent"]
    stones["Route stones, footer board, place pages"] --> search
    calc["Fare calculator"] --> search
    cards["Package pages"] --> plan
    ask["Question form on /contact"] --> sent
    search --> book["/cabs/book"] --> review["/cabs/review"] --> sent
    search -.-> wa_ask(["Unknown route: ask on WhatsApp"])
    plan --> sent
    sent -.-> wa(["WhatsApp to the owner, prefilled"])
```

## 5. User flows

```mermaid
flowchart TD
    start(["Visitor"]) --> kind{"Cab or full trip?"}
    kind -- "Cab" --> known{"Route in our km table?"}
    known -- "No" --> ask(["Ask fare on WhatsApp"])
    known -- "Yes" --> cars["Picks a car with its fare"] --> details["Name, number, pickup"] --> check["Checks and presses Book now"]
    kind -- "Full trip" --> steps["Places, dates, car and stay, budget"] --> check
    check --> wa(["WhatsApp opens with the formatted message and booking number"])
    check --> done["Thank you page with the number"]
    check -.-> save["F: saved first, owner alerted"] -.-> admin["F: /admin shows the booking"]
```

## 6. Shared components

```mermaid
flowchart TD
    layout["layout: fonts, Header, Footer, TabBar"] --> pages["Pages (server)"]
    ui["ui.js: Photo, Head, cards, buttons, Field"] --> pages
    booker["Booker + CityPicker"] --> pages
    calc["FareCalculator"] --> pages
    details["BookingDetails"] --> review["ReviewPage"]
    planner["Planner"] --> review
    review --> sent["SentPage"]
    draft["lib/draft: typed answers, this tab only"] --> details
    draft --> planner
    draft --> sent
```

## 7. Data & API map

```mermaid
erDiagram
    BOOKING {
        string ref "DFT-XXXXXX, unique"
        string from
        string to
        string trip "one-way or round-trip"
        string date "YYYY-MM-DD"
        string returnDate "round trip only"
        string time
        string category
        string model
        int km
        int fare "computed on the server"
        object fareBreakdown
        bool demoFare
        string name
        string phone "10 digits, 6 to 9 start"
        string pickupAddress
        string status "new, confirmed, completed, cancelled"
        date createdAt
        date updatedAt
    }
    RATE_LIMIT {
        string key "ip plus action"
        int count
        date expiresAt "TTL index"
    }
```

| Endpoint | Method | Auth | Used by |
|---|---|---|---|
| `/api/bookings` | POST `{ from, to, trip, date, returnDate, time, model, name, phone, pickupAddress, website }` → 201 `{ ref, whatsappUrl }` | public: validated, fare recomputed on the server, honeypot `website`, rate limit 5 per 10 min per IP | /cabs DetailsForm |
| `/api/admin/login` | POST `{ password }` → sets session cookie | public, rate limit 5 per 15 min per IP | /admin/login |
| `/api/admin/logout` | POST → clears the cookie | session | admin header |
| `/api/admin/bookings` | GET `?status=&q=&page=` | session | /admin |
| `/api/admin/bookings/[ref]` | PATCH `{ status }` | session | /admin/bookings/[ref] |

Storage: MongoDB Atlas (free tier), database from `MONGODB_DB`, collections `bookings` (indexes: `ref` unique, `{ status, createdAt: -1 }`, `{ phone }`) and `rate_limits` (TTL on `expiresAt`). Tests use a separate local MongoDB in Docker on port 27018, database `dhruv_test`.

## 8. Design decisions

- **Look (R3c to R11, applied in Phase G):** cream page `#F8F3E9`, navy `#0F2A44`, taxi yellow `#F5B700`, light only. Archivo for headings and prices, Mukta for text, a small Material Symbols subset for icons, all served from our own site. No gradients as decoration, no pastel tiles.
- **Logo:** built with the `logo-design` skill. The concepts are only in the git history now. The chosen mark becomes the favicon (`app/icon.svg`), the header logo and the OG image. The first draft (star, mountains and road) was dropped because it looked generic.
- **Animation library (one):** none. CSS transitions only, and `prefers-reduced-motion` is respected.
- **Component source:** our own components, which is a small set.

### Cab booking rules (Phase F, decided with the user on 2026-12-10)
1. **Distance comes from our own city list,** not a maps API (free, no key). `lib/cities.js` holds the cities and a km table. The tricity (Zirakpur, Chandigarh, Mohali, Panchkula) counts as one start zone. A From and To pair that is not in the table shows no fare: "Ask the fare on WhatsApp", prefilled.
2. **Calendar:** the browser's own date picker (`<input type="date">`). It opens a real calendar on Android, iPhone and desktop, needs no library and is accessible. Past dates are blocked. Round trip asks for a return date too.
3. **Categories → models:** Sedan, SUV and MUV, Tempo Traveller. The client's 5 real cars plus a few **demo models** (marked `demo: true` in data) so the flow looks full. Photos are licence-checked (CC0, CC BY, CC BY-SA, public domain) and credited on `/credits`, like every photo so far.
4. **Demo fares, clearly labelled.** Every fare shows a "Demo fare" tag until the client sends real rates; the tag comes from data, so it disappears per model once a real rate is set. Fares are never invented beyond this table:

   | Category | Model | Seats | Demo rate per km | Driver allowance per day |
   |---|---|---|---|---|
   | Sedan | Swift Dzire (client) | 4 + 1 | ₹12 | ₹300 |
   | Sedan | Toyota Etios (client) | 4 + 1 | ₹12 | ₹300 |
   | Sedan | Honda Amaze (demo) | 4 + 1 | ₹13 | ₹300 |
   | SUV and MUV | Maruti Ertiga (client) | 6 + 1 | ₹15 | ₹300 |
   | SUV and MUV | Toyota Innova Crysta (client) | 7 + 1 | ₹19 | ₹400 |
   | SUV and MUV | Toyota Innova Hycross (demo) | 7 + 1 | ₹22 | ₹400 |
   | Tempo Traveller | Tempo Traveller 12 seater (client) | 12 + 1 | ₹26 | ₹500 |

   Formula (`lib/fare.js`, pure, unit tested): **one way** = max(km, 100) × rate + 1 driver day. **Round trip** = max(2 × km, 250 × days) × rate + days × driver allowance, where days counts the start and return dates. Tolls, parking and state entry tax are shown as "extra, paid on the way". The **server recomputes** the fare on every booking; a fare sent by the browser is ignored.
5. **Booking reaches the owner** two ways: saved in MongoDB (admin panel) and, on the success screen, the customer's WhatsApp opens prefilled to 917310224488 with the booking ref. No paid WhatsApp API.
6. **Phone number is required** for a cab booking (10 digits starting with 6 to 9), because the owner must call to confirm. Name and pickup address are required; time is optional.
7. **Admin:** one owner password. Only its scrypt hash (`ADMIN_PASSWORD_HASH`) lives in server env; the session is an HMAC signed, httpOnly, Secure, SameSite=Strict cookie that expires in 12 hours (signed with a key from that hash). Every admin page and API checks the cookie on the server. Login is rate limited and its error never says which part was wrong.
8. **Changes when Phase F restarted (user, 2026-12-24: "ab admin wala or jo bhi leads wala hai start karo"):**
   - Every request kind is saved through one route, `POST /api/requests`, into one collection, `requests` (F6 and F19 together).
   - The browser makes the booking number, because the WhatsApp message must open at the tap, before any answer from the server. The server only inserts: a number that already exists is never overwritten.
   - The save starts at the tap (`keepalive`), and the thank you page checks it again. It says "We have your booking" only after the server says so; without a database it asks the visitor to press send in WhatsApp, as before.
   - One admin secret instead of two: the session is signed with a key taken from `ADMIN_PASSWORD_HASH`, so a new password also logs every device out.
   - Admin forms use Server Actions (Next.js checks their origin), each one checks the session itself.
   - No honeypot: the requests come from review pages, not from one plain form. Origin check, strict checks and rate limits stay.
   - Tests start a throwaway `mongod` on port 27018 from a local program file, so Docker is not needed.
9. **Rate limits live in MongoDB** (TTL collection), because an in-memory counter resets on every server instance.

### Voice rules (the assistant follows all of these)
1. **The mic starts only on a user tap.** It never auto-starts on page load, and the browser asks for permission once.
2. **One question at a time**, and every reply is 1–2 short sentences.
3. **No talking over the user.** Speech stops the moment the mic opens. After a voice answer, the mic re-opens automatically once the assistant finishes speaking (hands-free mode). After a typed answer it does not.
4. **Everything is also on screen.** The transcript shows every turn, live interim text appears while listening, and typing works the same as speaking.
5. **Read back before saving.** The full summary is read out, and the booking is created only after a clear "yes".
6. **Numbers are read digit by digit** (7 3 1 0 …), and phone numbers are validated as 10 digits starting with 6–9.
7. **There is always a way out.** "Start over" or "cancel" resets the flow, a Stop button ends both speech and listening, and Call and WhatsApp are always visible.
8. **The assistant never promises a price.** Fares are confirmed by the team on call or WhatsApp.
9. **No silent failures.** If the mic is not supported or permission is denied, the assistant says so and falls back to typing.
10. **Privacy:** no audio is sent to our server, only the text. This is said under the mic button.
11. **Language:** `en-IN` voice by default, with a toggle for `hi-IN` (Hindi) in Phase C.

## 9. Build order

### Phase A — Foundation
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| 1 | Setup: Next.js JS scaffold, `jsconfig`, `.env.example`, folders per ARCHITECTURE.md | done | 2026-11-02 | Next 16.4.4 + React 19.3.1, security headers in `next.config.mjs`; `next build` ok |
| 2 | Test harness: `node --test` for `lib/`, Playwright (`playwright-core`) E2E, `tests/e2e/regress.sh` | done | 2026-11-02 | `tests/e2e/e2e-home.mjs` (7 checks, port 3100, Edge) + `regress.sh`. Suite correctly fails on the missing favicon (404), which step 4 fixes |
| 3 | Design foundation: tokens in `app/globals.css`, light theme, focus styles | done | 2026-11-02 | `minimalist-ui` direction; fonts via next/font (now Inter only); tokens, buttons, card, skip link, reduced motion. Dark mode removed (light only). Build ok, phone has no horizontal scroll |
| 4 | Logo: `public/logo.svg` + `app/icon.svg` + `Logo` component | done | 2026-11-02 | User picked **d1 Road badge** (A+C combination) after 3 rounds; roof sign redrawn as a trapezoid so it no longer reads as a jar lid. Built with the `logo-design` skill (kaankiziltug, MIT). Favicon `app/icon.svg`, `public/logo.svg`, `components/Logo.js` (inline mark + live-text name). E2E 9/9; mutation (favicon removed) caught, 2 fails |
| 5 | Layout shell: Header (mobile menu), Footer, `lib/business.js` (single data source), 404 | done | 2026-11-02 | Sticky header (logo, nav, Call button, phone Menu that closes on Escape and on link click), footer (address with map link, both numbers, WhatsApp), 404 page, sticky footer. Unit 6/6, E2E 22/22. Mutations caught: Escape handler, WhatsApp encoding. Fixed after screenshots: phone header wrapping, footer gap |
| 6 | Phase A regression | done | 2026-11-02 | build ok · unit 6/6 · e2e-home 22/22 · 0 failing parts |

### Phase B — Website sections
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| 7 | Hero (Call / WhatsApp / Book CTAs) | done | 2026-11-02 | `components/Hero.js`: promise headline, routes line, Book / Call / WhatsApp (pre-filled message) CTAs, "Book by voice" card linking to #book. E2E 28/28 (6 hero checks, CTAs above the fold on phone). Mutation (Book link) caught |
| 7b | Mobile pass (user: most visitors are on phones) | done | 2026-11-02 | Sticky bottom action bar (Call, WhatsApp, Book), phone header shows logo and Menu, thumb-sized hero buttons, anchored sections land below the header. E2E grew to 42 |
| 8 | Fleet section | done | 2026-11-02 | 5 cars from `lib/business.js` (unit test), drawn side-view icons for now, one column on phone. Mutation on scroll-margin caught after making the check deterministic |
| 9 | Services & routes section | done | 2026-11-02 | Merged into 11c (destinations gallery, nav Services lands there) |
| 10 | Contact section (tel, WhatsApp, map link) | done | 2026-11-02 | Call, WhatsApp and Visit cards plus a lazy keyless Google Maps embed (`mapEmbed` unit test). Phone: cards above the map. E2E 72/72 |
| 11a | Real car photos in Fleet (licence-checked) | done | 2026-11-02 | 5 Wikimedia Commons photos (1 public domain, 2 CC BY, 2 CC BY-SA), served through next/image. Etios photo with another taxi firm's logo rejected. Credits on the `/credits` page linked from the footer, which meets the CC attribution terms. Nav links changed to `/#section` so they work from any page. E2E 48/48 |
| 11b | Portfolio feel: hero with a large travel photo | done | 2026-11-02 | Full-bleed Lahaul hairpin road photo (Wikimedia, CC BY 4.0, resized to 2400px with sharp, credited on /credits). Dark scrim keeps white text readable; full screen height on desktop; yellow Book button, white outline Call and WhatsApp. Eager load with high fetch priority for LCP. E2E 52/52. Mutation (light scrim on phone) caught |
| 11c | Destinations gallery: Chardham, Himachal, Delhi, Chandigarh tricity, with photos | done | 2026-11-02 | 4 licence-checked Commons photos (1 CC0, 3 CC BY), resized with sharp. Phone: photo on top and text on a navy panel (short cards). Tablet and up: text over the photo on a scrim; desktop 2 large 4:3 columns (4 narrow ones crowded the text). `photoCredits()` feeds /credits (10 photos). Unit 9/9 (incl. no dashes in copy), E2E 60/60. Found and stopped an orphaned test server on 3102; suites now refuse to run on a busy port. No mutation for the layout change |
| 11d | How booking works (3 steps) + Why ride with us (only facts from the business card, no fake reviews or numbers) | done | 2026-11-02 | `components/HowItWorks.js` (numbered ol), `components/WhyUs.js` (4 reasons with own line icons), copy in `lib/business.js` with a no-dash unit test. Unit 10/10, E2E 67/67 incl. a tablet (820px) pass that caught a misplaced CSS rule |
| 11 | Phase B regression | done | 2026-11-02 | build ok · unit 11/11 · e2e-home 72/72 · 0 failing parts. Cleanup: no unused CSS classes, exports or debug leftovers |

### Phase B2 — More pages and interaction (planned 2026-11-07)
User asked for more pages, more interaction, "our packages" and "happy customers". Ground rules: no invented prices, policies or reviews. Packages are suggested trip plans (real routes, typical days, fare on request). Reviews appear only once the client sends real ones.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| B2.1 | Packages: `lib/packages.js`, `/packages` page, home teaser, nav link | done | 2026-11-07 | 3 suggested plans (Chardham, Do Dham, Shimla and Manali) with real routes as a timeline, typical days, suggested car, no prices; "Ask fare on WhatsApp" prefills the package; "Plan your own trip" card. 2 new CC BY photos. Credits moved to `lib/credits.js` (no circular import). Unit 13/13 (incl. no price in packages), new suite e2e-packages 18/18, e2e-home 72/72. Mutation (fare message without package name) caught by unit and E2E |
| B2.2 | Happy customers: `lib/reviews.js` (real reviews only), section, share CTA | done | 2026-11-07 | Empty today, so the section reads "Travelled with us?" with a prefilled WhatsApp share button and no cards; real reviews switch it to "What our customers say". `isPublishable()` (unit tested with good and bad samples; mutation caught) filters every review. Card layout checked with two temporary layout reviews that were removed straight after (verified). E2E home 75/75 |
| B2.2b | Customer trip photos (8, from the client, 2026-11-07) in a swipeable carousel (user: not a Pinterest grid) | done | 2026-11-07 | Replaced the first grid and dialog viewer with `components/PhotoCarousel.js`: CSS scroll snap (native swipe), photo in focus with neighbours peeking, arrows, dots, autoplay that stops on touch and never runs with reduced motion. Mutations caught: autoplay not stopping, reduced motion ignored, old narrow desktop slides. Earlier notes: Files moved to `public/images/customers/01..08.jpg` (no EXIF or GPS in them). Section now "Happy customers / Moments from our trips"; tap opens viewer with Previous, Next, arrow keys, Escape. Alt text says only what is in the photo. Unit test checks files, sizes and alt. Bugs found by screenshot and fixed: unreadable viewer buttons, empty bands around landscape photos (both now tested; both mutations caught). Client must have the families' permission, children appear in 3 photos |
| B2.3 | FAQ accordion (native details), answers only from known facts | done | 2026-11-07 | 7 questions built from `lib/business.js` (phones, fleet, address), no prices or invented policies; native details/summary (keyboard tested). Unit 15/15, E2E home 79/79 |
| B2.4 | Interaction: scroll reveal (reduced motion respected), fleet filter by group size, active nav link | done | 2026-11-07 | `components/PageEffects.js` (IntersectionObserver reveal with stagger, scroll spy for nav, aria-current on /packages) and `components/FleetFilter.js` (chips with aria-pressed, live count). Content stays visible if JS never runs. 3 mutations caught (filter stuck on all, reduced motion ignored, after making the test wait for effects). E2E home 97/97 |
| B2.6 | Client's real priced packages (2026-11-07): Kasol 3 days 2 nights Rs 17,000 per person all included; Kasol 4 days 3 nights Rs 13,900 per person; Manali 4 days 3 nights Rs 16,500 per person | done | 2026-11-07 | Tours (priced, client data) and plans (fare on request) split in `lib/packages.js`; `formatPrice` shows ₹17,000 style (unit tested incl. lakh grouping). Home teaser shows the 3 tours with prices; /packages has Tour packages then Yatra and trip plans. 2 new Kasol photos (CC BY), credits now 14. No itinerary invented for the tours. Unit 21/21, e2e-packages 21/21. Prices now come from the client, so the "no price" tests change on purpose. Kasol 4D is cheaper than 3D: confirm with the client |
| B2.5 | Phase B2 regression | done | 2026-11-07 | build ok · unit 21/21 · e2e-home 98/98 · e2e-packages 21/21 · 0 failing parts. Cleanup: no unused CSS, exports or debug leftovers |
| B2.7 | Fix: carousel photo in focus stuck at the left edge on wide screens (user report with screenshot) | done | 2026-11-07 | Cause: slide offsetLeft was measured from the page, not the track, so centring and active detection were off by the container margin (a full slide on 1900px screens). Fix: `.carousel-track { position: relative }`; stronger pop out (neighbours scale 0.86, opacity 0.45). New checks centre the active photo after every move, also at 1920px; they fail without the fix (3 fails) and pass with it. Also: nav highlight now clears in sections without a nav link (mutation caught). e2e-home 103/103, e2e-packages 21/21, unit 21/21 |

### Phase B3 — Booking form (planned 2026-11-07)
Voice booking is deferred, so every Book button needs a working target. A short form that opens WhatsApp with the details filled in: no AI, no server, no cost. Voice can sit on top of it later.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| B3.1 | `lib/booking.js`: validate the fields and build the WhatsApp message (unit tested) | done | 2026-11-07 | Pickup required, drop required unless a package, date required and not in the past, people 1 to 50; message lists only filled details, package bookings leave out the trip type. 9 unit tests; 3 mutations caught (past date, drop with package, trip type in package message) |
| B3.2 | `#book` section with the form; Book buttons prefill it; every "by voice" promise replaced | done | 2026-11-07 | `components/BookSection.js` + `components/BookingForm.js` (labels, inline errors with aria, focus on first error, 48px inputs at 16px, success state with "Open WhatsApp again"). Prefill: data-book-* on cars and destinations, `/?package=` from /packages. Hero card now "Book in a minute", calendar icon on the phone Book button, FAQ, steps and 404 copy updated. New suite e2e-booking 29/29 (WhatsApp is recorded, never opened). Screenshot found date and time going out of line on error; fixed and tested |
| B3.3 | Phase B3 regression | done | 2026-11-07 | build ok · unit 30/30 · e2e-booking 29/29 · e2e-home 103/103 · e2e-packages 22/22 · 0 failing parts |

### Phase B4 — Premium polish (planned 2026-11-07)
User: a grey shadow around the carousel photo looks wrong, the site does not feel premium or interactive enough, and a reload should land at the top of the page. Rules from `premium-interaction-craft`: transform and opacity only, hover only on pointer devices, one set of timing tokens, reduced motion respected.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| B4.1 | Remove the carousel shadow; reload always starts at the top of the page | done | 2026-11-07 | Shadow removed (it was clipped by the track into a grey box). Inline head script: manual scroll restoration, and on a reload the old #hash is dropped and the page starts at the top; fresh links like /#book still land on the section. New suite e2e-polish 6/6; mutation (no script) caught 3 fails |
| B4.7 | Facebook page link (user, 2026-11-07) in footer and contact | done | 2026-11-07 | https://www.facebook.com/share/18bo2AcbGZ/ |
| B4.2 | Header transparent over the hero photo, solid after scrolling | done | 2026-11-07 | Hero slides under the sticky header (`--header-h`), full screen on desktop; white logo and links, yellow Call and tagline over the photo; solid after 24px; phone menu forces the solid header. Initial state set by the head script (no flash), kept in sync by PageEffects. Mutation (menu rule) caught |
| B4.8 | Gentle smooth scrolling (user, 2026-11-07) and mobile hardening | done | 2026-11-07 | `lenis` 1.3.27 via `components/SmoothScroll.js`: wheel easing on desktop, native touch on phones, off with reduced motion, anchors honour scroll-margin (a double offset was found and fixed; mutation caught). CSS scroll-behavior removed. Fleet chips wrap on phones. No sideways scroll or off-screen element on /, /packages, /credits, 404 at 360, 375 and 390px; equal 64px section spacing on phones |
| B4.3 | Hero entrance (staggered) and a slow photo zoom | done | 2026-11-07 | CSS only (runs without JS): copy rises 80ms apart, card last, photo settles from 108% over 18s. The new 360/375/390px check caught the zoom causing sideways scroll; fixed with overflow hidden on the photo layer. Reduced motion instant |
| B4.4 | Moving strip of real routes under the hero | done | 2026-11-07 | `components/RouteStrip.js`: 12 places from `lib/business.js`, seamless CSS loop, pauses on hover, read once by screen readers, still and wrapped with reduced motion (mutation caught). No sideways page scroll |
| B4.9 | Professional phone numbers (user, 2026-11-07) | done | 2026-11-07 | `formatPhone` shows +91 73102 24488 everywhere; hero button reads "Call now" so it fits half a phone width. Unit 30/30, e2e-home 104/104 |
| B4.10 | Photo credits (user asked to remove them) | decided 2026-12-11 | | User: no credits anywhere. Removed from the prototype. On the live site the /credits page and footer link go only after R5 replaces every photo that needs attribution |
| B4.5 | Button and card micro interactions with motion tokens | done | 2026-11-07 | `--dur-fast`/`--dur-base` tokens; hover only under (hover: hover): buttons lift 1px, car and package photos zoom, reason icons turn yellow, chip borders darken; press feedback on chips, carousel controls and cards; touch screens get no hover leftovers (mutation caught). Phone polish from a full page review: sections 48px on phones (was 64), chips fit two lines, still route strip compact. User asked for consistent buttons: audit at 390/820/1440 found hero buttons with 12px side padding and trip chips bigger than filter chips; unified and now tested at all three widths (the check failed on the old build) |
| B4.6 | Phase B4 regression | done | 2026-11-07 | build ok · unit 30/30 · e2e-booking 29/29 · e2e-home 104/104 · e2e-packages 22/22 · e2e-polish 63/63 · 0 failing parts |

### Phase B5 — Mobile premium pass (planned 2026-11-07)
User: on phones the text is too big, elements feel plain and the page is too long and straightforward. Phone only (max width 767px); desktop stays as it is; no sideways scrolling.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| B5.1 | Phone type scale: smaller, tighter headings and compact controls | done | 2026-11-07 | h1 32px, h2 24px, card titles 16 to 17px, body 15px, every button 48px on phones (one size, tested) |
| B5.2 | Compact layouts: destination tiles 2 by 2, packages and cars as photo rows, reasons 2 by 2, steps as a timeline | done | 2026-11-07 | Phone page 14,347px to 9,453px. Destinations now photo tiles with a scrim at every width. Fixed after screenshots: phone card padding leaking into photo rows, big step and reason titles, gap after the last step |
| B5.3 | Full screen hero with text at the bottom (no extra card on phones), glass action bar | done | 2026-11-07 | Old phone tests for the previous layout updated on purpose; new checks for tiles, hero, heading sizes, 2 by 2 reasons. e2e-home 106/106, e2e-polish 63/63 |
| B5.5 | Professional footer at every width (user, 2026-11-07) | done | 2026-11-07 | Navy footer: brand with labelled 44px social buttons, quick links, popular trips (link to their package), contact with icons, bottom bar. 4 columns on desktop, brand plus 3 columns on tablet, brand then 2 columns then contact on phones (all tested). Navy, brand with social icons, quick links, popular trips, contact with icons, bottom bar |
| B5.4 | Before and after phone screenshots, Phase B5 regression | done | 2026-11-07 | build ok · unit 30/30 · e2e-booking 29/29 · e2e-home 106/106 · e2e-packages 22/22 · e2e-polish 71/71 · 0 failing parts |
| B5.6 | Remove the hero booking card at every width (user, 2026-11-07) | done | 2026-11-07 | Card, its styles and its tests removed; hero copy stands alone over the photo |
| B5.7 | Replace the moving route strip with an interactive route picker (user: second section is plain) | done | 2026-11-07 | `components/RoutePicker.js` + `lib/routes.js`: 8 places, Chardham first as an SVG hill road drawn from dham to dham with the car following it (animateMotion, same easing as the line; a mismatch found by screenshot made the car race ahead, now tested and caught by mutation). Straight drives show a dashed road and a driving car. Book this route prefills the form (drop or Chardham package), fare on WhatsApp. Route strip removed. e2e-polish 78/78. Approximate road distance and drive time from Zirakpur, suggested car, book and fare buttons. Distances are approximate and should be checked by the client |
| B5.9 | Where we go: scroll based stacking cards (user, 2026-11-07) | done | 2026-11-07 | Sticky cards 14px apart, `components/StackProgress.js` sets --p so the covered card shrinks to 92% and dims; reduced motion keeps them flat. User: the last card must land like the others. Padding after the list did not work (sticky stays inside the content box, all four collapsed); a content spacer (::after) fixed it. Exit gap equals the normal section padding (48px phone, 96px desktop), so no extra empty space; all tested. Each place a large card that sticks; the next slides over it while the one below shrinks and dims. No sideways scroll; reduced motion keeps cards flat |
| B5.8 | Phase regression | done | 2026-11-07 | build ok · unit 30/30 · e2e-booking 29/29 · e2e-home 106/106 · e2e-packages 22/22 · e2e-polish 84/84 · 0 failing parts |

### Phase M — Maintenance (planned 2026-12-10)
Full project review on 2026-12-10 found Next.js 16.4.4 affected by security advisories (`npm audit`, and `next build` stops once with an upgrade notice). User approved the upgrade in the current checkout.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| M1 | Upgrade next 16.4.4 → 16.5.1 (security), lenis 1.3.27 → 1.3.30, playwright-core 1.64.1 → 1.65.2; full regression | done | 2026-12-10 | `npm audit`: 0 vulnerabilities (was 1 moderate). No code change needed. build ok (no security stop) · unit 30/30 · e2e-booking 29/29 · e2e-home 106/106 · e2e-packages 22/22 · e2e-polish 84/84 · 0 failing parts |

### Phase F — Cab search, fares and admin panel (planned 2026-12-10)
Client wants a RedBus / IRCTC style flow in place of the Book a ride button: From and To, a calendar date, proceed, see all cars, open a car to see its models with the fare, and the booking reaches the admin panel and WhatsApp. User decisions: city list with our own km table, save + customer's WhatsApp, MongoDB Atlas, one owner password. Demo cars and demo fares are allowed and labelled. Rules: section 8, "Cab booking rules".
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| F1 | Pure data and fare logic: `lib/cities.js` (cities, zones, km table, `distanceKm`), `lib/cabs.js` (categories, models, demo flags, rates), `lib/fare.js` (`quote()` with breakdown). Unit tests incl. unknown pair, past date, round trip days, minimum km | done | 2026-12-10 | 17 cities (tricity as one zone, 19 km pairs; route picker km checked against it by a test), 3 categories, 7 models (2 demo: Amaze, Hycross), demo rates from section 8. `validateTrip` (cities, trip kind, real calendar dates, past date, return date, 30 day cap) and `quote`/`quoteAll` with breakdown. Unit 48/48 (18 new). Mutations caught 8/8: one way minimum, round trip day minimum, day count, past date, impossible date (test strengthened after it survived), driver days, reverse lookup, from price. Removed a dead same zone check |
| F2 | Photos for the demo models (licence checked, resized, credited on /credits) | done | 2026-12-10 | Honda Amaze (CC0, Saiphani02, shot in India) and Innova Hycross (sold abroad as Zenix; CC BY-SA 4.0, Ethan Llamas; plate already blank, small bystanders in the background). Rejected: a Zenix photo with a driver and a gym logo, one with a private plate, one cluttered street. Resized to 1280px with sharp, EXIF removed (checked). `/images/fleet/<id>.jpg` like the fleet; credits come from each demo model's `photo`; /credits now 16. Unit 49/49, e2e-home 107/107 (count 14 → 16 on purpose, new demo credit check). Mutations caught: missing credit, missing photo file |
| F3 | `CabSearch` component in the hero in place of Book a ride: From and To (searchable list), swap, trip type, date (and return date), validation, goes to `/cabs?…`. Layout (user, 2026-12-10): desktop = a white search card on the right side of the hero photo, copy stays on the left; phone = like booking apps, a shorter hero with the heading on top and the search card overlapping the bottom of the photo, so From and To show without scrolling | done | 2026-12-10 | `components/CabSearch.js`: plain GET form to /cabs (works without JS), cities grouped (tricity first; reduce, not Object.groupBy, for older iPhones), swap, one way or round trip toggle, today by default, real date checks via `validateTrip`. Booking app style boxes (small label over value, swap on the divider). Desktop: card right of the copy. Tablet 768 to 959: one wide bar (From and To side by side, date beside Search). Phone: heading and card both on the photo, date beside Search; user asked for smaller text and more vertical air on phones: h1 28px, h2 22px, buttons and action bar 44px, sections 64px, more space under the navbar and above the card. Checked at 13 sizes (320 to 1920, landscape). New suite e2e-cabs 36/36; home 107, polish 84, booking 28, packages 22, unit 49. Old Book a ride, 32/24px heading, 48px section and 48px button checks changed on purpose. Mutations caught: submit with errors, phone date and Search line. Known: on 320px and iPhone SE height the Search button needs a short scroll |
| F4 | `/cabs` page: search summary with edit, distance, category cards with "from ₹", open a category to see models with fare breakdown and Demo fare tag, unknown route state | done | 2026-12-24 | Built in G3 at `/cabs/search` |
| F5 | Backend foundation: add `mongodb` driver, `lib/db.js` (one cached client, env checked at start), indexes, `.env.example`, test MongoDB in Docker on port 27018 (`dhruv_test`), integration test harness | done | 2026-12-24 | `lib/db.js` (one client, indexes, forgets a failed connection), `mongodb` driver 8, `.env.example`. Tests use the installed mongod on port 27018 with a temp folder (`tests/mongo.mjs`), not Docker |
| F6 | `POST /api/bookings` + `lib/bookings.js`: validation, server side fare, ref DFT-XXXXXX, honeypot, Mongo rate limit, `{ ref, whatsappUrl }`. Integration tests incl. tampered fare, bad phone, unknown model, spam, 429 | done | 2026-12-24 | One route for every kind: `POST /api/requests` (`lib/incoming.js` checks and prices, `lib/requests.js` saves). Origin check, 10 KB limit, 10 tries in 10 minutes. No honeypot (decision 8) |
| F7 | (pages built in G3; left: call the API, loading and network errors, "saved" on the thank you page) Details and confirm on `/cabs`: name, phone, pickup address, time; submit, loading, errors (validation, network, 429), success with ref and Open WhatsApp. E2E full flow | done | 2026-12-24 | Saving starts at the tap and WhatsApp opens at once. The thank you page says "We have your booking" only when saved, else "Press send in WhatsApp". Any changed detail gives a new number |
| F8 | Admin auth: `lib/auth.js` (scrypt check with node:crypto, signed cookie), `npm run admin:hash`, `/admin/login`, logout, rate limit. Tests: wrong password, tampered cookie, expired cookie, outsider refused | done | 2026-12-24 | scrypt hash, signed 12 hour cookie, `npm run admin:hash`, 5 tries in 15 minutes. One secret (decision 8) |
| F9 | Admin bookings: `/admin` list (filter by status, search phone or ref, newest first), `/admin/bookings/[ref]` detail with status change, call and WhatsApp the customer. E2E: owner sees a new booking; outsider gets login page and 401 from the API | done | 2026-12-24 | `/admin`: list, search, filters, counts, pages of 50; `/admin/bookings/[ref]`: status, final fare, driver, private note, call, WhatsApp to the customer, delete; `/admin/bookings/new` for phone bookings. An open admin shows new leads within 30 seconds with a line, a sound and a count in the tab. Unit 39, database 6, e2e-admin 79/79 (owner, visitor, 4 kinds of outsider, 7 widths), 7 of 7 mutations caught |
| F10 | Rewire old booking paths: `#book` section shows CabSearch (free text form removed), Book buttons on fleet, destinations and route picker prefill To; tests for the old form updated on purpose; move `todayISO` from `lib/booking.js` (imported by `lib/fare.js`) before deleting that file | done | 2026-12-24 | Done in G3: every booking path uses the new booking box, `todayISO` moved to `lib/dates.js`, the free text form is gone |
| F11 | Phase F regression + ARCHITECTURE.md, blueprint.html updated; phone and desktop screenshots of the whole flow | todo | | |
| F12 | Review fix: carousel live region announces only when the visitor moves it, plus a Pause button (WCAG 2.2.2) | done | 2026-12-24 | Not needed: the carousel is gone with the old design |
| F13 | Review fix: footer year (static page) and `#0f2a44` → `var(--brand)` token cleanup | done | 2026-12-24 | Not needed: the old footer and tokens are gone with the old design |
| F14 | Admin: edit rates per model (after the client sends real rates; removes the Demo fare tag) | done with F17b | | waits for the client's rates |
| F15 | Offers (user, 2026-12-11): `offers` collection (package or route, original price, offer price, valid from and to, active), admin create, edit, hide; public section shows only active, in date offers with the original price struck through. No offer appears unless the owner adds it | done with F17b | | demo cards in the prototype only |
| F16 | Seasonal recommendations (user, 2026-12-11): `recommendations` collection (place, season or months, why now, photo, linked route or package, order), admin manages them; the home section shows the ones for the current season | done with F17b | | |
| F17a | Website reads its content from MongoDB (user, 2026-12-24): `lib/startContent.js` is the first copy, `content` collection holds one document per set (packages, cars, cities, pairs, places, picks, faqs, photos, reviews, settings), `getSite()` caches it and a save renews it, browser parts get it from a context, `npm run content:seed` puts missing sets in the database and never overwrites | done | 2026-12-24 | Atlas seeded: 10 sets. Public suites unchanged and green (booking 44, launch 106, layout 2474, plan 38). A build now reads the database, so a build fails (and the old site stays) if Atlas is down |
| F17b | Admin for every set: sidebar, list with up, down, hide, edit, delete and add, one validated form built from `lib/contentSets.js`. Reviews added on the user's request (2026-12-24): only what the owner enters, the section stays hidden while empty. Replaces F14 to F16 | done | 2026-12-24 | `/admin/content/[set]`. Unit 42, database 10, e2e-admin 79, e2e-content 88 (rate change reaches visitors and the saved fare, offer, hide, delete, outsiders refused); 7 of 7 mutations caught. Photos can be chosen from the 28 on the site; new ones come with F18 |
| F18 | Photo uploads for the admin on Cloudflare R2 (built on ImageKit 2026-12-24, moved to R2 on the user's request 2026-12-31, before any photo was uploaded) | done | 2026-12-31 | unit 43, database 10, e2e-content 106 with a fake R2, 4 of 4 mutations caught (one needed a stronger test); a real upload is not tested yet: needs the bucket and its keys in `.env.local` and Vercel |
| F18a | Site runs on Cloudflare Workers (user, 2026-12-31): OpenNext, R2 for photos and finished pages, D1, one database connection per request, tests on Cloudflare's local engine | done | 2026-12-31 | unit 43, database 10, browser 2739 on the local Workers engine, 2 of 2 mutations caught; not deployed yet |
| F18b | Deploy to a workers.dev test address on the free plan, check it live, read the real CPU use, then choose the plan, join the domain and stop Vercel | in progress | 2027-01-01 | live on dhruv-fine-trip.dhruvfinetrip.workers.dev. 202 page visits, 0 errors. CPU: finished pages mostly 5 to 9 ms, pages made per visit (plan, cab search, admin login) median 33 to 44 ms, slowest 584 ms, not stopped by the free limit so far. First byte about 0.53 s against 0.18 s on Vercel. Login, photo upload and a booking work live. Left: plan, domain and Vercel |
| F18c | Faster on Cloudflare, and the email on the website (user, 2027-01-01: admin pages and the website are slow): one kept database connection, a near copy of finished pages, no cab searches loaded in advance, a sign that a tap in the admin works, email as a setting | done | 2027-01-01 | unit 43, database 11, admin 81, booking 44, content 108, launch 107, plan 38, layout 2366; 1 of 1 mutation caught; live: a database call 90 ms, the admin's alert check 110 to 120 ms, background requests per page 34 to 41 before, 24 to 28 now |
| F18d | Every WhatsApp message in one format (user, 2027-01-01: the admin's message to a customer was one paragraph): `replyText`, the fare calculator and routes without a price use `buildMessage` | done | 2027-01-01 | unit 46, admin 82, booking 44, content 108, launch 107, plan 39; six live test bookings of every kind with every field filled |
| F18e | Every new request is emailed to the owner (user, 2027-01-01) through Resend, free plan, 100 a day | done | 2027-01-01 | unit 49, admin 85, booking 44, content 108; one live booking, Resend confirmed it had the email. Later, with the domain: verify it in Resend and change the sender in `lib/mail.js` |
| F18f | Cab search, details, review and the planner are finished ahead of time and read the address in the browser (user, 2027-01-01: lighter, with no difference in how they work) | done | 2027-01-01 | unit 49, database 11, admin 85, booking 46, content 109, launch 111, layout 2366, plan 42; 22 addresses and 11 steps compared with the live site; 3 of 4 mutations caught (Edge keeps the place on Back by itself, so that line is for other browsers); layout shift under 0.01. Live after the deploy: median 13 ms for the search and 14 to 17 ms for the planner, 33 to 44 ms before |
| F18g | Admin section "Page text and photos" (user, 2027-01-01): titles, texts and photos of every page, one form for each page. Stays in code: menu and button names, form labels and errors, the booking pages after the search, hotel choices, car types, Google titles, logo, share image, the words of WhatsApp messages | done | 2027-01-01 | unit 50, database 12, admin 85, booking 46, content 147, launch 111, layout 2366, plan 42; every page compared with the live site before a change: same words; 3 of 3 mutations caught |
| F18h | The admin asks before a photo is deleted, and when an item is deleted or gets another photo asks if the old upload should go too; then its files leave Cloudflare first and the library after (user, 2027-01-01) | done | 2027-01-01 | unit 50, database 12, admin 85, booking 46, content 156, launch 111, layout 2366, plan 42; 3 of 3 mutations caught |
| F18i | Folder cleaned (user, 2027-01-01): design prototypes, logo drafts, Vercel files and editor settings removed. They stay in the git history, last in commit 7c41f28 | done | 2027-01-01 | code checked for unused files, exports, styles and photos: none |
| F18j | The maker is named (user, 2027-01-01): "Website by NxtFolds" with a link in the footer, a creator tag in every page, author in `package.json` and the new `README.md` | done | 2027-01-01 | unit 50, database 12, admin 85, booking 46, content 156, launch 112, layout 2366, plan 42; footer looked at on 390 and 1440 |
| F18k | Domain `dhruvfinetrip.com` (user, 2027-01-01, bought from Cloudflare): joined to the Worker with www, the address fixed in `lib/site.js`, every other address sends visitors there | done | 2027-01-01 | unit 51, database 12, admin 85, booking 46, content 156, launch 112, layout 2366, plan 42; both addresses open live |
| F18l | Emails from the domain: verify it in Resend, then change the sender in `lib/mail.js` | done | 2027-01-02 | Resend accepted an email from bookings@dhruvfinetrip.com; full regression green |
| F18m | Found on Google and in AI answers (user, 2027-01-01: "SEO, AEO and GEO, so that this service is the best in its town"): a page for every route, `/cabs/zirakpur-to-<city>`, made from the owner's cities, rates and cars: distance, time, every fare, short answers to what people ask. Not one page per pickup town: near copies count as spam at Google | done | 2027-01-01 | unit 55, database 12, admin 85, booking 46, content 158, launch 208, layout 2593, plan 42; 4 of 4 mutations caught; looked at on 390 and 1440; competitors rank with route pages (CabBazar, MakeMyTrip) |
| F18n | Business, route, tour, breadcrumb and question data for search engines on every page; titles that say taxi and town; links to the route pages. Demo fares stay out of titles, answers and this data. No llms.txt: Google says it is not needed | done | 2027-01-01 | tested with F18m. Left for the owner: Google Business Profile, Search Console, Bing, real rates, real reviews |
| F19 | Save trip plans and questions as well as cab bookings (`kind` field) through `POST /api/bookings`, same formatted WhatsApp text built on the server | done | 2026-12-24 | Done with F6: cab, trip plan or package, daily ride, question |
| F20 | Owner alerts for real: web push from the server to the owner's phone when a booking is saved (service worker, keys in server env, works with the admin closed; iPhone needs the admin added to the home screen), unread state in the database | todo | | free, no paid service; design comes from R10 |

### Phase R — Full UI redesign prototype (planned 2026-12-10)
User paused Phase F after F3 and asked for a complete new look, built first as ONE standalone HTML file (all CSS, JS and animation inside it), researched from travel and cab booking sites and the UI skills, perfect at phone, tablet and desktop. The main site is not touched until the user approves the prototype; then it is applied in its own steps. Phase F continues from F4 afterwards.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| R1 | Research references (travel agency and cab booking sites) and pick the direction with the UI skills | done | 2026-12-10 | Savaari and GozoCabs (trip type tabs and booking box first, fare shown up front, popular route network), travel agency roundups (Colorlib, MediaBoom, Wix: big imagery and storytelling), taxi site roundups (Subframe: ride info on top, fleet clarity). Skills: premium-web-experience → design-taste-frontend (dials 6/5/4). User rules kept over skill defaults: Inter, light theme only, no dashes in copy |
| R2 | `design/redesign.html`: every home section redesigned, booking search included, motion in plain CSS and JS, real content and licensed photos | done | 2026-12-10 | One file, about 80 KB: split hero with the booking box (One way or Round trip, From and To with swap, dates, live demo fare hint), photo pair; facts row; popular route tickets (swipe row, Select fills the search); destination bento; fleet tabs (arrow keys); packages (one featured, two compact); how it works timeline that draws itself; customer photo grid; FAQ (one open at a time); navy contact band with map; footer; phone glass action bar. Search opens a sheet: categories → models with fare breakdown → details (name, phone, pickup) → prefilled WhatsApp. Phosphor icons and Inter from CDNs; images from ../public/images. Motion: CSS entrance, IntersectionObserver reveals (no scroll listeners), reduced motion respected |
| R3 | Check the prototype at 360, 390, 768, 820, 1024, 1440 and 1920 px, keyboard and reduced motion; fix what screenshots show | done | 2026-12-10 | Full page screenshots at 390, 820, 1440 looked at section by section; flow test over a local HTTP server 33/33 (phone and desktop: errors and focus, route fill, live fares, sheet, model fare, detail checks, WhatsApp text, Escape, round trip, tab keys, every image loads, no console errors, reduced motion). Fixed after screenshots: return date showing on one way, caret under the swap button, 3 line desktop heading, uneven photo masonry, broken address layout, cramped phone facts and fleet tabs, fare hint breaking into pieces, errors staying after a fix. Map only loads over HTTP, not from a file |
| R3b | v2 after user feedback (2026-12-10: "more colourful, redesign properly, every view"): colourful but tied to the brand | done | 2026-12-10 | Navy to blue hero banner with yellow highlight words, blue glows (a yellow glow turned muddy green over navy, removed), photo stack with a route stamp; booking box rides over the banner bottom: one bar on desktop (From, To, dates, Search), two rows on tablet, stacked on phones, coloured field icons, yellow trip toggle. One marquee of destination pills coloured by region (mint Himachal, coral Delhi, saffron Uttarakhand, sky Punjab; static with reduced motion). Four tinted reason tiles; sky routes section with region banded tickets; bento with coloured arrows; yellow fleet section with icon tabs; packages with coloured stay tags; navy how it works with coloured step icons and a gradient line; photo grid in fixed areas with a yellow share band; FAQ cards; yellow contact band with the map; navy footer. Phone action bar steps aside while the booking box is on screen. Removed two unconfirmed claims (AC in every car, no advance payment). Checked by section screenshots at 390, 820 and 1440 (fixed: muddy glow, stamp text overflow, invisible label on tinted sections, gaps in the photo grid, tall share band on tablet, step card spacing, phone chips pushing Search below the fold). Flow test 33/33, no sideways scroll at any width |
| R3c | v3 colour correction (user, 2026-12-10: "colours still look AI generated, the palette must not look AI made") | done | 2026-12-10 | Palette cut to navy #0F2A44, taxi yellow #F5B700 and neutral greys (#F6F6F3 page, #EFEFEB, #E4E4DF lines, #5B616B text); pastel sky, mint, coral and saffron removed everywhere (tiles, field icons, strip, ticket bands, stay tags, step icons, sheet). Hero is now the real Lahaul road photo under a navy wash instead of a gradient with blurred glows; photo stack and stamp dropped. Labels are plain uppercase text with a short yellow rule instead of coloured icon pills. Bold colour only in two blocks (navy how it works, yellow contact). No coloured glows on buttons, lighter shadows, thinner borders, h2 at 700. Flow test 33/33, section screenshots at 390, 820, 1440, no sideways scroll. v2 kept in the scratchpad for comparison |
| R3d | Cream option (user asked "cream instead of white?") | done | 2026-12-10 | `design/redesign-cream.html`, built from redesign.html by changing only the neutral tokens (page #F8F3E9, cards #FFFDF8, lines #E7DFCF, muted text #5F5A52, about 6:1 on cream) and the header and action bar glass. User picked cream on 2026-12-10: the cream tokens now live in redesign.html and the separate cream file was removed |
| R3e | Phone hero redesign and a new footer (user, 2026-12-10) | done | 2026-12-10 | Phones: edge to edge banner under the header, the road photo clear at the top and the words on a navy fade, h1 28px on 2 lines, three fact tiles in one row (icon over text, "4 to 12 seaters" short label), booking box riding over the bottom; Search cabs fully on screen at 390x844; trip toggle kept on one line at 360px. Tablet and desktop hero unchanged. Footer: dashed yellow road line on top, brand with Facebook, WhatsApp and Call buttons, Explore links, Popular routes links that fill the search (tested), Reach us list with icons, bottom bar with Photo credits and Back to top; tablet puts brand beside Reach us. Flow test 33/33, no sideways scroll |
| R3f | Fonts and type size (user, 2026-12-10: "use better fonts, not AI fonts", then "a little smaller") | done | 2026-12-10 | Inter replaced. Checked the ₹ glyph first (Barlow and Red Hat lack it). `design/fonts.html` compares options; the user picked Archivo for headings, prices and the brand name (font-stretch 112%) with Mukta for text (also has Hindi). Sizes reduced: body 16px, h1 max 48px (26px on phones), h2 22 to 32px, smaller tile, package and FAQ titles; inputs stay 16px so iPhones do not zoom. Flow test 33/33, no sideways scroll at 390, 820, 1440 |
| R3g | Icons (user, 2026-12-11: "icons make it look AI generated, use genuine icons like React icons") | done | 2026-12-11 | Phosphor removed. Material Symbols Rounded (Google, filled) loaded as a 20 glyph subset and used only where an icon carries meaning (call, location, seats, bags, menu, close, arrows, swap, car category, why us); WhatsApp and Facebook use their official marks from Simple Icons (CC0). Decorative icons and icon tiles removed from fields, tabs, buttons, labels, tickets, packages, mobile menu; hero chips became a plain fact line; steps use numbers. Main site: `react-icons` (md and si sets) gives the same glyphs |
| R3h | Offers and Recommendations sections in the prototype, and a reference led rework of every section after the hero (user, 2026-12-11) | done | 2026-12-11 | References: Veena World and Pickyourtrail (starts from price per person, deal labels), MakeMyTrip trip ideas (where to go in December from Chandigarh), Intrepid (where to go and when, savings), Savaari (route fare lists). New order after the hero: popular destination chips (marquee removed), trust bar (fare first, door pickup, talk to a person, Zirakpur office), Holiday deals (photo cards, Save badge, struck original price, nights and days, sample prices labelled), Where to go this season (Winter and Summer tabs, current season first; Chardham under Summer because the dhams close in winter), Popular routes and fares (rate card list, fills the search), fleet, how it works, photos, FAQ, contact. Removed: why tiles, ticket cards, destinations bento, separate packages section, coloured section labels. Section headers: title left, link right. Flow test 33/33; 360, 390, 820, 1440 checked, icons render, no sideways scroll |
| R3i | Longer, more interactive landing and an extra page (user, 2026-12-11) | done | 2026-12-11 | Landing now: hero, trust bar, Holiday deals (All, Himachal, Yatra, Weekend filters; inclusions; struck price; live countdown to 31 Dec; Chardham card with fare on request), Where to go month by month (12 month picker, current month first; winter snow picks, spring yatra start, monsoon short safe drives, autumn yatra), Chardham Yatra feature (photo background, facts, usual route that draws itself, Plan my Yatra sets a round trip to Haridwar), Popular routes and fares, Fare estimator (destination, trip, people 1 to 12, days 1 to 15; suggested car by group size; animated total; WhatsApp exact fare; See all cars fills the search), fleet, how it works, photos, FAQ, contact. All packages page view at #all-packages (filters, tours with sample offers, yatra plans with usual routes, custom trip card, back button). Hero photo settles slowly; reduced motion turns movement off. New interaction suite 48/48 (phone and desktop, keyboard, reduced motion), flow 33/33. Fixed on the way: a replace that turned $$ into $ and stopped the reveal script, hidden days stepper showing, low contrast yatra label, page view scroll and focus ring |
| R3j | Phone polish (user, 2026-12-11: "improve phone UI, fix alignment, smaller text") | done | 2026-12-11 | Phone only (767px and below): body 15px, h1 24px, h2 20px, card titles 15 to 16px, paragraphs 14px, buttons 13px at 44px tall, fare total 32px (inputs stay 16px for iOS). One 20px gutter: booking box no longer inset. Section headers put the title and its link on one row. FAQ shows questions before the help card. Contact actions side by side. Smaller step circles with a line segment per step. Route rows on one line (From Zirakpur moved to the intro). Compact chips, filters and month buttons. Desktop unchanged (checked). Flow 33/33, interactions 48/48, 360 and 390 checked, no sideways scroll |
| R6 | Full redesign v6 as a complete travel agency site, still one HTML file (user, 2026-12-24: "premium, industry standard, more pages, equal spacing, zero mistakes on phones") | done | 2026-12-24 | Pages by hash route: home, cabs, cars (results), booking, done, packages, package detail, destinations, destination detail, chardham, offers, fleet, about, contact, help, not found. Milestone stones for popular routes. One spacing scale. Photos that need no credit where available (design/img). Checked on 320 to 430px phones, tablet and desktop. 16 kinds of page. The new D logo (user image, 2026-12-24) is traced to `design/logo.svg` (99.6% pixel match) and used in the header, footer, drawer and tab icon. Checks: 1880/1880 (20 addresses at 13 widths from 320 to 1920px, booking flow, links, copy rules) |
| R7 | Footer redesign (user, 2026-12-24) | done | 2026-12-24 | Distance signboard of popular routes, contact rows, office, link columns, social links. Checked at 13 widths |
| R8 | Plan a trip (user, 2026-12-24: "the client selects route, trip, budget, everything, and it reaches WhatsApp formatted"): places, dates, people, car, stay, budget, contact, review; every booking and request is saved first and then sent as one formatted WhatsApp message with a booking number | done | 2026-12-24 | Decision: save AND WhatsApp. WhatsApp alone loses the lead when the visitor does not press Send. Route `#/plan`, 4 steps and a review; package pages open it prefilled. Website checks 1992/1992 |
| R9 | Admin panel prototype `design/admin.html` (user, 2026-12-24: "the client can access, update, delete and add everything"): bookings, packages and offers, cars and rates, routes, destinations, monthly picks, questions, trip photos, business details | done | 2026-12-24 | Works in the browser: it shares browser storage with redesign.html, so an edit shows on the prototype site. No real login or server yet; that is Phase F. Add, edit, hide, reorder, delete with undo, photo upload shrunk to 1000px, offer end date, bookings with status, final fare, driver, private note and a ready WhatsApp reply. Admin checks 151/151 (every action checked on the website, 8 widths); 4 of 4 mutations caught. Also works opened as a file |
| R10 | One press booking and owner alerts (user, 2026-12-24): the visitor picks place or package, date and budget in the home booking box; one button saves the lead and opens WhatsApp to the owner; the admin shows "You have a new booking" or "You have a new lead" with sound, bell and browser alert | done | 2026-12-24 | Cab and package = booking; trip plan, question and daily ride = lead. Saved on the button press, not before. Admin 163 checks passed; 3 mutations caught (no alert, old leads alert again, lead not saved). Alerts work only while the admin is open in the same browser until F20. Not tried: real phone, real WhatsApp send, sound by ear, browser alert with permission |
| R11 | Design pass 2 (user, 2026-12-24: "improve it more"): brighter hero with the booking box over its edge, ready package suggestions in the planner, day by day plans, included lists, share with family | done | 2026-12-24 | Website 2109 checks passed at 320 to 1440px; phone and desktop screenshots looked at. Day plans are samples until the client confirms them |
| R4 | User review; after approval, plan the steps to apply it to the main site | done | 2026-12-24 | Approved ("haan, ab yeh design main website par lagao"). Steps are in Phase G |
| R5 | Photos that need a credit (user, 2026-12-24: remove Photo credits everywhere, not needed) | in progress | 2026-12-24 | /credits page, footer link and `lib/credits.js` removed. 5 photos replaced from Wikimedia Commons, no credit needed: shimla ("View of Shimla", CC0), delhi ("India Gate-5", public domain), kasol ("Parvati valley himalayas", CC0), milestone ("The Campsite for Kheerganga trek", CC0), car-innova ("Toyota Kijang Innova Reborn 2022", CC0). Still under a licence that asks for the author's name: car-dzire, car-etios, car-hycross, car-tempo. No free photo found; use the client's own car photos. The photo descriptions in the database still describe the old photos |

### Phase G — The approved design on the main site (planned 2026-12-24)
The prototype becomes real Next.js pages with real addresses. Differences from the prototype, on purpose: no made up offer prices (F15 rule: an offer shows only when the owner adds one), demo cars carry a Demo car tag, no fake admin login, and the thank you page does not say "saved" until the database exists (F6, F19). The admin panel and saving come right after, with F5 to F9 and F17 to F20.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| G1 | Foundation: tokens and styles, self hosted Archivo, Mukta and icon fonts, photos in `public/img`, content and fare data in `lib/`, header, menu, tab bar, footer | done | 2026-12-24 | Fonts and icons are self hosted (no request to Google Fonts from visitors). Lenis is not needed any more |
| G2 | Content pages: home, packages and one package, destinations and one place, chardham, offers, fleet, about, contact, help, not found | done | 2026-12-24 | No made up offers: the home band shows the client's own tour prices. Demo cars carry a tag |
| G3 | Cab flow: `/cabs`, `/cabs/daily`, `/cabs/search`, `/cabs/book`, `/cabs/review`, `/sent`, one formatted WhatsApp message with a booking number | done | 2026-12-24 | Typed details stay in the tab (sessionStorage), so Back, a reload and a return from WhatsApp keep them. The booking number changes only with the trip or car |
| G4 | Trip planner `/plan` (4 steps and a review), daily rides and questions | done | 2026-12-24 | Same tab storage as G3. Daily rides and questions open WhatsApp at once |
| G5 | Remove the old components, styles, photos and Lenis; new unit and browser tests; mutation checks; full regression; docs | done | 2026-12-24 | Unit 30/30 · e2e-booking 44/44 · e2e-plan 37/37 · e2e-layout 2474/2474 (22 addresses at 13 widths, every link and photo) · 6 mutations caught (one needed a stronger test first). Bugs found and fixed: From list never opened in the prototype; focus on the first error could be lost; two Continue buttons on phones. Not tried: real phone, real WhatsApp send, Vercel |

### Phase C — Voice booking assistant (deferred by the user on 2026-11-07)
Options discussed: A rule-based (free), B full LLM, C mix (rule-based flow in code plus an LLM only to pull details out of free Hinglish speech, behind an env flag). Recommended C. Decide when this phase starts.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| 12 | `lib/agent.js`: pure conversation state machine plus unit tests covering every step, "start over", bad phone and FAQ | todo | | |
| 13 | `POST /api/agent`: validates input, whitelists state, rate limit | todo | | |
| 14 | ~~`lib/bookings.js` + `/api/bookings`~~ built in Phase F (F6, F9); the voice agent will call the same `POST /api/bookings` | moved | | |
| 15 | `VoiceAgent` UI: transcript, text input, mic + Stop, interim text, states (idle/listening/thinking/speaking/error) | todo | | |
| 16 | Voice layer: Web Speech STT + TTS, hands-free re-listen, digit-by-digit numbers, unsupported/denied fallback | todo | | |
| 17 | Hindi (`hi-IN`) voice toggle | todo | | |
| 18 | Phase C regression | todo | | |

### Phase D — Polish & launch
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| 19 | SEO: metadata, OG image, LocalBusiness JSON-LD, robots + sitemap | done | 2026-12-24 | Also a phone home screen icon, canonical addresses and a no framing header. `lib/site.js` takes the address from Vercel. New `e2e-launch.mjs` 106/106; full regression green; 1 mutation caught |
| 19a | First launch on Vercel without the database (user, 2026-12-24: "live kar do"), then check the live address | done | 2026-12-24 | Live at https://travel-six-livid.vercel.app (Vercel project `travel`, joined to the GitHub repo, so a push to main also deploys). Checked on the live address: launch, booking and planner suites, photos, private files give 404. Requests reach the owner on WhatsApp only. Demo fares still need the client's OK |
| 20 | Motion & polish: CSS only, reduced-motion respected | todo | | |
| 21 | Launch readiness audit + final regression | todo | | |

### Phase E — Phone & WhatsApp agent (later, needs paid services)
The plan is to start the same assistant on a **phone call** or a **WhatsApp chat**. `lib/agent.js` is pure and has no browser code, so these channels reuse it unchanged.
| # | Step | Status | Done on | Notes |
|---|---|---|---|---|
| 22 | WhatsApp Cloud API webhook `/api/whatsapp`: text messages go through `lib/agent.js` (needs a Meta Business account + number) | todo | | |
| 23 | Phone calls via Exotel / Twilio Voice: call goes to their STT, then `lib/agent.js`, then their TTS (needs a paid number) | todo | | |
| 24 | Owner notification on new booking (WhatsApp template / SMS) | todo | | |
| 25 | Phase E regression | todo | | |

Status values: `todo` · `in progress` · `done` · `blocked (<reason>)`

## 10. Open questions & risks

- **Hosting:** Cloudflare Workers (decided 2026-12-31; Vercel before that). Bookings go to MongoDB Atlas free tier (decided 2026-12-10). The user creates the Atlas cluster and puts `MONGODB_URI` in `.env.local` and in Cloudflare; the value never goes in chat or code. Owner: user, before F6 can run against Atlas (tests use local Docker).
- **Demo cars and fares (Phase F):** the client must send real per km rates, driver allowance and minimum km, and say which demo models to keep. Until then every fare carries a Demo fare tag. Do not launch with demo fares without the client's OK. Owner: user.
- **City km table:** approximate road distances from the tricity; the client should check them once (same as the route picker). Owner: user.
- **Admin password:** the user picks it and runs `npm run admin:hash` to get the hash for `.env.local`; the plain password never goes in a file. Owner: user.
- **Which number gets WhatsApp bookings?** 7310224488 is assumed. Owner: user.
- **Photos:** real photos of their cars would look much better than icons. Can the client send some? Owner: user.
- **Browser support:** Web Speech recognition works in Chrome, Edge and Android Chrome, but not in Firefox. On iOS Safari support is partial. Typing always works as the fallback.
- **Phase E costs:** a WhatsApp Business API number and an Exotel/Twilio number are paid and need the client's KYC.
