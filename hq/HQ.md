# Whichway: HQ

Start here. Latest handover: [`HANDOVER_2026-12-27.md`](HANDOVER_2026-12-27.md).

## Now (27 December 2026)

- **Play:** 0.5.1 (code 9) on production and all testing tracks.
- **Website:** `main`, 0.7.0.
- **Next release:** 0.7.0 (code 11), to Internal testing first. It includes 0.6.0, which Martin checked on the Doogee
  and which never went to Play by itself. Production needs a separate go-ahead from Martin.
- **Lead:** a new lead took over on 27 December, in Martin's app project.

## Tasks

- 0.7.0 (code 11), branch `release/0.7.0`: clearer location button and supporter payments. Martin's go on
  27 December: merge, Internal testing, create the three products. Still needed before production: the Data safety
  change and a test purchase from a copy installed by Google Play.
- CARTO map key: Martin to get one, limited to this website and app. CARTO now asks every user of its maps for a key; an
  app that earns money counts as commercial, free up to 1,000,000 map images a month
  (https://www.carto.com/legal/basemap-terms/). It never goes in the repo or a chat. (27 December)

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

- 27 Dec: `main` (with pull request 7) merged into `release/0.6.0`. Android build run 52082329409 passed. The page was tried
  in Chromium with stand-in map and routing data: 8 languages at 4 sizes, no overflow, version line right, double-click
  zooms without adding a point, dragging a point with a mouse works. Martin then checked it on the Doogee: all fine.
- 27 Dec: pull request 7 merged by the coordinator: version line in the help. Handover written.
- 26 Dec: pull request 5 merged: phone layout, accessibility, fault fixes. Pull request 6 opened for 0.6.0.
- 23 Dec: 0.5.1 promoted to closed and open testing. Listing text sent to Play in 13 locales, with the title
  "Whichway: Road Trip Planner" and the short description "Compare road trip routes, add stops, then send one for
  driving directions".
- 21 Dec: 0.5.1 sent to production.
