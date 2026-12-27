# Whichway: HQ

Start here. Latest handover: [`HANDOVER_2026-12-27.md`](HANDOVER_2026-12-27.md).

## Now (27 December 2026)

- **Play:** 0.7.0 (code 11) in production since 27 December. 0.8.3 (code 15) on Internal testing since 27 December. 0.5.1 (code 9) on open and closed testing.
  Supporter products active: Supporter £1.99, Friend £4.99, Patron £9.99.
- **Website:** `main`, 0.8.3 (code 15): dark mode, headings for screen readers, the CARTO map style with its key. Published by
  `pages.yml` (Website). If "pages build and deployment" also runs after a merge, the Pages source is still set to a branch:
  that copy has no key and hides the CARTO style. Set the source to "GitHub Actions" and run Website again.
- **Next release:** promote 0.8.3 from Internal testing to production, on Martin's go-ahead.
- **Tried by Martin on the Doogee, 0.8.1, 27 December:** map, moving and zooming, dark mode, saved journeys.
- **Not tested:** a supporter payment; 0.8.3 and the CARTO style on a phone; any screen reader. The Supporter section shows only
  in a copy whose recorded installer is Google Play, so a copy put on over Wi-Fi hides it.
- **With Google:** the location permissions declaration, sent 27 December. Play's deadline is 28 January 2027. If the app
  targets Android 17 (API 37), a one-time precise location must use Android's own location button.
- **To check in the Console:** whether the new phone screenshots (`store/phone-*.png`) were ever uploaded. `listing.yml` sends
  text only.
- **Lead:** a new lead took over on 27 December, in Martin's app project.

## Tasks

- CARTO map key: Martin has one, limited to this website and the app, kept in KeePassXC and as the GitHub secret
  `CARTO_API_KEY` (27 December). `tools/add-carto-key.sh` puts it into the published copies, never into the repo.
  Free up to 1,000,000 map images a month, commercial use included (https://www.carto.com/legal/basemap-terms/).

## Decided by Martin, 27 December 2026

- Add supporter payments (replaces the choice of 21 December). Supporter £1.99, Friend £4.99, Patron £9.99.
- Draw a clearer location button.
- Promo videos stay up, although they show the old layout.
- No screen reader claim in the release notes until someone has tried one.

## Records

- `PRODUCT.md`: audience, positioning and fixed rules (Martin, 26 December)
- `store/listing.md`, `store/listing.json`: Play listing
- `docs/PUBLISHING-SPEC.md`: plan and decisions from 9 December; older than the current state in places
- `hq/AUDIT_2026-12-26.md`: design and accessibility audit

## Log

- 27 Dec: 0.8.3 merged (pull requests 13 and 14) and sent to Internal testing, run 52158730125: boxes on the map stay white in dark
  mode, because the map is always a daylight map (Martin); one request a second to the route and search servers; "Fix the map" link.
- 27 Dec: terms of CARTO, OpenStreetMap, Nominatim and OSRM read: nothing found against supporter payments. CARTO's terms bar
  turn-by-turn use and maps shown in a moving vehicle; Whichway has no live location view. FOSSGIS's German terms not read yet.
  Later: let place search move to another service without an app update, as Nominatim's policy asks.
- 27 Dec: 0.8.1 merged (pull request 11) and sent to Internal testing, run 52148028939. CARTO map images seen on the live site.
- 27 Dec: 0.8.0 merged (pull request 9), website only. 0.7.0 promoted to production, run 52108282211, and published the same
  day. Data safety form updated with purchase history. Location permissions declaration sent.
- 27 Dec: 0.7.0 merged (pull request 8) and sent to Internal testing, run 52089907575; products created, run 52090304427.
- 27 Dec: Martin allows records-only changes to be merged without asking. App code, website and Play need his yes each time.
- 27 Dec: `main` (with pull request 7) merged into `release/0.6.0`. Android build run 52082329409 passed. The page was tried
  in Chromium with stand-in map and routing data: 8 languages at 4 sizes, no overflow, version line right, double-click
  zooms without adding a point, dragging a point with a mouse works. Martin then checked it on the Doogee: all fine.
- 27 Dec: pull request 7 merged by the coordinator: version line in the help. Handover written.
- 26 Dec: pull request 5 merged: phone layout, accessibility, fault fixes. Pull request 6 opened for 0.6.0.
- 23 Dec: 0.5.1 promoted to closed and open testing. Listing text sent to Play in 13 locales, with the title
  "Whichway: Road Trip Planner" and the short description "Compare road trip routes, add stops, then send one for
  driving directions".
- 21 Dec: 0.5.1 sent to production.
