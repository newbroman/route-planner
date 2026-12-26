# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

The Android app on Google Play is a Kotlin WebView wrapper around the same page, so it is designed as web.

## Users

Primary: drivers who want to choose their own road, and compare the options before setting off, planning at home or while parked. Motorcyclists, campervan and caravan owners, and scenic or classic-car drivers are examples of them, not a narrower target.

## Product Purpose

Whichway plans a drive between two places. The user sets a start and destination, shapes routes by tapping the map to add points they must pass through, compares them by time and distance, saves the journey, and hands the chosen route to a navigation app. It is a planner, not a turn-by-turn navigator.

## Positioning

Compare your own routes: shape several routes for one journey yourself, see them side by side by time and distance, then send one to your navigation app.

## Operating Context

- Used on phones (Android app and mobile browser) and on wider screens in a browser.
- The chosen route is handed to Google Maps, HERE WeGo or a GPX file. For Waze and Apple Maps the app offers only the points as a list to copy, and says plainly that it is not a perfect match.

## Capabilities and Constraints

- One `index.html` in vanilla JS with Leaflet, shared by the website and the Android app. No framework and no build step for the page.
- Up to 8 routes per journey and 25 points per route. Google Maps takes at most 9 points.
- Journeys are stored on the device only. No accounts, no server.
- Maps, routing and place search use free public services (OpenStreetMap and CARTO tiles, OSRM, Nominatim) while testing. They need a connection; the app shell opens offline.
- Journey times do not include live traffic. The app must say so.
- Eight languages: English, French, German, Spanish, Italian, Dutch, Polish, Portuguese. All are equal: every wording or layout change must work in all of them. Wording lives in `tools/strings.py`; run `tools/build-i18n.py` after editing it.
- Terms used in the app: journey (the whole plan), route (one option within it), point (a place a route must pass through).
- Undecided: whether to pay for map, routing or search services, and whether live traffic is worth paying for.

## Brand Commitments

- Name: Whichway. Published under Hollingham Apps.
- Existing icon in `icons/`.

## Evidence on Hand

- Store screenshots and feature graphic in `store/`; promo and walkthrough videos on the Hollingham Apps YouTube channel.
- The translations were written by Claude and have not been checked by native speakers.
- There are no testimonials, reviews, ratings or usage figures on record. Do not invent any.

## Product Principles

1. The driver chooses the road; the app shows the consequences in time and distance.
2. Comparing routes is the main job. Anything that hides or slows the comparison is a cost.
3. Be plain about limits: traffic, points dropped in a hand-off, services that are down.
4. No account, adverts or tracking.
5. One simple page that works the same on the web and in the Android app.

## Accessibility & Inclusion

WCAG 2.x level AA is required, including contrast, keyboard use and screen readers.
