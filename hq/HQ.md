# Whichway: HQ

Start here. Latest handover: [`HANDOVER_2026-12-27.md`](HANDOVER_2026-12-27.md).

## Now (27 December 2026)

- **Play:** 0.5.1 (code 9) on production and all testing tracks.
- **Website:** `main`, with the new phone layout, still labelled 0.5.1.
- **Next release:** 0.6.0 (code 10) in pull request 6, not merged. Waiting for Martin's phone checks, then his go.
- **Lead:** a new lead took over on 27 December, in Martin's app project.

## Records

- `PRODUCT.md`: audience, positioning and fixed rules (Martin, 26 December)
- `store/listing.md`, `store/listing.json`: Play listing
- `docs/PUBLISHING-SPEC.md`: plan and decisions from 9 December; older than the current state in places
- `hq/AUDIT_2026-12-26.md`: design and accessibility audit

## Log

- 27 Dec: `main` (with pull request 7) merged into `release/0.6.0`. Android build run 52082329409 passed. The page was tried
  in Chromium with stand-in map and routing data: 8 languages at 4 sizes, no overflow, version line right, double-click
  zooms without adding a point, dragging a point with a mouse works. Not tried on a phone.
- 27 Dec: pull request 7 merged by the coordinator: version line in the help. Handover written.
- 26 Dec: pull request 5 merged: phone layout, accessibility, fault fixes. Pull request 6 opened for 0.6.0.
- 23 Dec: 0.5.1 promoted to closed and open testing. Listing text sent to Play in 13 locales, with the title
  "Whichway: Road Trip Planner" and the short description "Compare road trip routes, add stops, then send one for
  driving directions".
- 21 Dec: 0.5.1 sent to production.
