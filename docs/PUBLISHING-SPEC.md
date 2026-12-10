# Whichway (route planner): spec for promotion and app-store release

Written 9 December 2026. Nothing in this document has been built yet. It is a plan to pick up later, written so that each task can be handed to a coding session with no other context.

## 1. Where the app stands

- Live at https://newbroman.github.io/route-planner/ and listed on the portfolio page.
- One `index.html` (vanilla JS, Leaflet 1.9.4 from cdnjs), plus `manifest.webmanifest`, `sw.js` and `icons/`. It installs from the browser and the app shell opens offline.
- Journeys are stored in `localStorage` on each device (`routeplanner.plans.v1`, `routeplanner.current.v1`). There are no accounts and no server.
- It depends on three free public services:

| Job | Service now | What its operator says |
|---|---|---|
| Map background | `tile.openstreetmap.org` | Best effort, no guarantee. Heavy use, including distributing a heavy-usage app, needs prior permission. Requests must carry a Referer. |
| Routing | `router.project-osrm.org`, fallback `routing.openstreetmap.de` | Demo servers. No guarantees, excessive use gets blocked, access can be withdrawn at any time, and access must not sit behind a paywall. |
| Place search | `nominatim.openstreetmap.org` | Not re-checked for this spec. From memory: about one request a second, no autocomplete. Verify before relying on it. |

**Consequence:** the app is fine for personal use and a few friends. It must not be promoted or put in a store until Phase 1 is done. A store listing on the current services would break their terms and would fail unpredictably for users.

## 2. Decisions that are Martin's

1. Which store: Google Play only, or Apple as well (Section 5 argues for Play first, Apple only if there is demand).
2. Whether any money can be spent per month on routing or tiles, and how much.
3. Whether live traffic matters enough to pay for (it is the main gap against Google Maps).
4. Whether to stay on `newbroman.github.io/route-planner` or buy a domain.
5. Whether the app should ever earn money. This affects which free tiers are allowed.

### Decided 9 December 2026

- Google Play first. Apple stays parked.
- Developer account: the app belongs on the Play account under `hollingham.apps@gmail.com`. On 9 Dec 2026 it was created by mistake on the `newbroman` personal account (under `martin.hollingham@gmail.com`) as package `io.github.newbroman.routeplanner`, with release 1 published to internal testing there. Martin deleted that copy on 9 Dec 2026 (Play allows recovery for 7 days, then it is gone for good). The package was changed to `io.github.newbroman.whichway` and the app was created afresh on the right account, which Play Console shows as an **Organization account** (so no 12-tester closed-test rule). Release 1 (0.1.0) went to internal testing there on 9 Dec 2026. Setup declarations and listing text are recorded in `store/listing.md`.
- First step is a Play **internal test** (up to 100 invited testers per app, no review wait). At that scale the current free map, routing and search services are acceptable, so Phase 1 is not needed before the internal test. It is still needed before closed, open or production release.

### Cost of map tiles beyond the free OpenStreetMap servers (checked 9 Dec 2026)

OpenStreetMap does not sell capacity on `tile.openstreetmap.org`: there is no paid tier, heavy users are expected to use another provider or host their own tiles.

| Provider | Free | First paid plan | Next |
|---|---|---|---|
| Stadia Maps (one credit pool for tiles, routing and search) | 200,000 credits a month, non-commercial only | Starter $20 a month, 1,000,000 credits, commercial use allowed | Standard $80 for 7.5M, Professional $250 for 25M |
| MapTiler | 100,000 requests a month, non-commercial | Flex, $25 to $30 a month (sources differ), 500,000 requests | Custom |
| Thunderforest | 150,000 tiles a month | $125 a month, 1.5M tiles | $255 for 15M |
| Self-hosted tiles | - | A VPS, rough guess £10 to £40 a month, plus upkeep | - |

Not checked: how many credits Stadia charges per tile, route or search. That decides how many users each plan carries.

## 3. Phase 1: replace the shared free services (required first)

### 3.1 Code change: one provider layer

All network calls currently sit in `osrm()`, `search()`, `reverse()` and the two `L.tileLayer` lines. Refactor them behind one object so providers can be swapped by editing a single block:

```js
const providers = {
  tiles:   { url, options },                 // one or more base layers
  route:   async (points, {alternatives}) => [{distance, duration, geometry:[[lat,lng],...]}],
  search:  async (text) => [{lat, lng, label}],
  reverse: async ({lat, lng}) => label
};
```

Distances stay in metres and durations in seconds, so nothing else in the page changes. Keep the current services as a named fallback provider.

### 3.2 Routing

| Option | Cost | Limit | Notes |
|---|---|---|---|
| openrouteservice Standard plan | Free | 2,000 directions a day, 40 a minute (checked 9 Dec 2026) | Needs an API key. A 10,000-a-day collaborative plan exists for academic, governmental and non-profit use. |
| Self-hosted OSRM or Valhalla, Great Britain extract | A small VPS, rough guess £5 to £15 a month | Whatever the server handles | Most control. Needs a monthly data refresh job. |
| Commercial API (Mapbox, TomTom, HERE, Google Routes) | Free tier then pay per request | Varies | The only route to live traffic. Prices not checked; verify at the time. |

**Recommendation:** openrouteservice first. One planning session makes roughly 10 to 30 routing calls, so 2,000 a day supports something like 70 to 200 sessions a day. Move to self-hosting when usage approaches that.

Things to verify in the openrouteservice docs when building (written from memory): requests are POST with JSON `coordinates` as `[lng, lat]`; geometry comes back as an encoded polyline; alternatives are requested with `alternative_routes` and only work without via points; `options.avoid_features` supports motorways, tolls and ferries.

### 3.3 Keeping the key private: a small proxy

A key inside `index.html` can be copied by anyone. Put a Cloudflare Worker (free plan) in front:

- Endpoints `/route`, `/search`, `/reverse`. The Worker adds the key and forwards the request.
- Accept requests only from the app's own origin.
- Limit each IP address (for example 60 routing calls an hour).
- Cache identical requests for 24 hours.
- Keep a daily counter. When the budget is nearly used, return a clear "busy, try later" response that the app shows as a message, then fall back to the public OSRM server.
- The key lives in a Worker secret. On the L14 any copy belongs in `~/keys/route-planner/` and the KeePassXC vault, never in the repo.

### 3.4 Map tiles

Stay with raster tiles and Leaflet (no rewrite). Pick a provider with a free tier and a key that can be locked to the app's domain. Candidates to compare at the time: Stadia Maps, MapTiler, Thunderforest. Check each one's terms for free-tier commercial use. Keep OpenStreetMap as the second layer in the layer switcher.

### 3.5 Place search

Use openrouteservice geocoding through the same proxy (one key, one quota to watch). Add search-as-you-type only once the provider allows it. Bias results to the current map view.

### 3.6 Done when

- No request from the app goes to `tile.openstreetmap.org`, the OSRM demo servers or Nominatim in normal use.
- The key appears nowhere in the repo or page source.
- Exceeding a limit shows a plain message and does not break saved journeys.
- The browser test (Section 7) passes against the new providers.

## 4. Phase 2: product work before telling people about it

In priority order. Items marked **(M)** are mechanical and well specified, suitable for a smaller model. Items marked **(J)** need judgement or a decision.

1. **(M)** Share a journey by link: encode the plan in the URL fragment, with a "Copy link" button. Replaces the copy-and-paste text for most uses.
2. **(M)** GPX export and import, so routes can go to sat-navs and other apps.
3. **(M)** Avoid motorways, tolls and ferries, per route (needs Phase 1 routing).
4. **(M)** A list of each route's points with reorder and delete, and a show/hide toggle per route.
5. **(J)** Drag the route line itself to shape it, as Google Maps does.
6. **(M)** "Locate me" to set the start. Asks for location permission; update the privacy page.
7. **(M)** Undo for the last change. Dark mode. (Kilometres option and a regional starting view were added in 0.2.0, 9 Dec 2026.)
8. **(J)** Live traffic or a departure time. Only possible with a paid provider. If not done, say clearly in the app that times are traffic-free (it already does, in small print).
9. **(M)** Privacy page hosted in the portfolio repo next to the existing one: no accounts, journeys stay on the device, and searches and route points are sent to the named map providers.
10. **(J)** Usage counting without tracking people (for example a privacy-friendly counter), mainly to watch the routing quota.
11. **(M)** Accessibility pass: keyboard use of the panel, labels, contrast.

## 5. Phase 3: app stores

### 5.1 Google Play (recommended first)

- **Method (built 9 Dec 2026):** a Kotlin WebView wrapper in `android/` that bundles the web app into the APK, the same pattern as the Polski wrapper. Package `io.github.newbroman.whichway`, targets API 36 (required by Play for new apps since 31 August 2026). See `android/README.md` for build, signing and upload steps. A Trusted Web Activity was the first idea and was dropped: the bundled wrapper needs no `assetlinks.json` entry and matches the existing build habits.
- **Account:** the one under `hollingham.apps@gmail.com` (not `newbroman`). Package `io.github.newbroman.whichway`.
- **Internal test:** needs only the signed bundle and a tester email list. No listing assets or review.
- **Before closed, open or production:** Phase 1 done; privacy policy URL; data safety form; content rating; at least two phone screenshots; a 1024 by 500 feature graphic; the 512 icon (exists); short and full descriptions. App name chosen 9 Dec 2026: Whichway (not yet checked for trademark or Play conflicts beyond a quick search).
- **Signing:** upload key in `~/keys/route-planner/` (owner-only) and KeePassXC, created by `android/setup-key.sh`. Built bundles go to `~/Downloads/apks/`. Play App Signing holds the real app key.
- **Risk:** Play rejects apps with limited functionality. A working planner with saving should pass; a broken map on review day would not, which is another reason Phase 1 comes before any public track.
- **Still to verify on a phone:** the wrapper has been compiled and inspected but never run on a device.

### 5.2 Apple App Store (only if there is demand)

- **Cost and tools:** annual developer fee (about $99, not re-checked) and a Mac with Xcode, or a cloud build service.
- **Method:** Capacitor wrapper with the web files bundled inside the app, not loaded from the website.
- **Main risk:** Guideline 4.2, minimum functionality. Apple regularly rejects web apps in a wrapper as "not sufficiently different from a web browsing experience", and developers report repeat rejections even after adding location or sharing. Plan real native features before submitting: GPX to the Files app and share sheet, hand-off to Apple Maps, saved journeys fully offline.
- **Meanwhile:** iPhone users can use "Add to Home Screen" from Safari today.

## 6. Phase 4: promotion

- **What it is for:** people who want to choose their own road, and compare options, before navigating. Likely audiences: motorcyclists, campervan and caravan owners, scenic and classic-car drivers, anyone avoiding particular roads.
- **Before any post:** Phase 1 done, share-by-link done, a 30-second screen recording, three screenshots in the README.
- **Search:** page title and description (done), an Open Graph image, register the page in Search Console (the portfolio repo already holds a Google verification file).
- **Places to post, smallest first:** portfolio page (done), friends and local groups, UK motorcycling and campervan forums, Reddit road-trip communities, AlternativeTo listing, the OpenStreetMap community news, then Show HN or Product Hunt only when the quota can take a spike.
- **Watch:** daily routing calls against the quota for a week after each post.
- **Money:** if the app ever charges or carries ads, re-read every provider's terms first. The OSRM demo servers in particular may not be used behind a paywall.

## 7. Testing

A headless browser test was used during the build: search two places, wait for a route, add a second route through a tapped point, save, start new, reopen, reload, and reload offline. It is not in the repo yet. Task **(M)**: add it under `tests/` with Playwright and run it in GitHub Actions on every push.

Not yet tested by a script: touch dragging of markers, the Google Maps hand-off, and "Suggest alternatives" producing extra routes.

## 8. Suggested order

1. Phase 1 (provider layer, proxy, new tiles and search). About two or three focused sessions.
2. Share link, GPX, privacy page, test in CI.
3. Google Play internal test now (wrapper built); closed test (12 testers, 14 days) after Phase 1.
4. Remaining Phase 2 items, then promotion.
5. Apple, only if people ask for it.

## 9. Figures to re-check when the work starts

Checked 9 Dec 2026: openrouteservice free limits; Google Play closed-test rule and $25 fee; OpenStreetMap tile policy; OSRM demo server terms; Apple 4.2 rejection pattern.
Not checked, written from memory: Nominatim limits, Apple's annual fee, Cloudflare Worker free limits, openrouteservice request details, VPS cost, commercial routing prices.


## Added in 0.3.0 (9 Dec 2026)

- Drag bar between the map and the routes list on phones: drag down for a full-screen map, up for a full-screen list, tap to hide or show the list. The bar shows the selected route's time and distance.
- "How to use" screen, shown once on first launch and from a button at the foot of the list.
- Eight languages: English, French, German, Spanish, Italian, Dutch, Polish, Portuguese. The app follows the device language and has a picker at the foot of the list. Wording lives in `tools/strings.py`; run `python3 tools/build-i18n.py` after editing it.
- The translations were written by Claude and have not been checked by native speakers.
- Not translated: the Play store listing, privacy policy and terms of use.

## Added in 0.3.1 and 0.4.0 (10 Dec 2026)

- 0.3.1: place search failed whenever the list was full screen (the app sent an empty map area). Fixed. Version number now shown at the foot of the "How to use" screen.
- 0.4.0: "Send to another app" under the Google Maps button. Waze (destination only: Waze links cannot carry via points), HERE WeGo (whole route, via points as stops), Apple Maps (start and destination, shown on Apple devices only), and a GPX file (route points plus the exact line) for OsmAnd, Organic Maps, Locus, TomTom, Garmin and similar.
- Android: the GPX file is handed to other apps through the system share/open sheet (FileProvider, `WhichwayNative.shareGpx`). Not yet tried on a real phone.
- Play tracks on 10 Dec: internal 0.3.1; closed (Alpha, UK) 0.3.0 live; open test (UK + EU/EEA, 31 countries) 0.3.0 submitted for review. Testers list "Whichway testers" on the internal track. Internal join link is /apps/internaltest/<track id>; /apps/testing/<package> is the closed/open link.
- 0.4.2 (decision, 10 Dec): offer Google Maps, HERE WeGo and a GPX file as hand-offs. Waze and Apple Maps are not offered as links; the chooser gives "Copy the points as a list" for them and says the result will not be a perfect match.

## Added in 0.5.0 (10 Dec 2026)

- "Use my current location" button (◎) beside the start and destination boxes. Web: browser geolocation. Android: ACCESS_FINE_LOCATION and ACCESS_COARSE_LOCATION, asked for on first press, foreground only; the app works if it is refused.
- Privacy policy updated the same day: location section, "Send to another app" section, permissions wording.
- To do before 0.5.0 goes beyond internal testing: update the Play Data safety form to declare Location (the position is sent to the routing and place-search services when used as a start or destination), and check the store listing's privacy answers still match.
