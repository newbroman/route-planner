# Whichway

A single-page driving route planner (repo name `route-planner`). Set a start and destination by searching or tapping the map, tap to add points a route must pass through, compare several routes by time and distance, save journeys by name, and hand the chosen route to Google Maps.

Live page: https://newbroman.github.io/route-planner/

- Everything is in `index.html` (vanilla JS, Leaflet from `android/vendor/leaflet`, shared with the Android app).
- Map: OpenStreetMap tiles. Routing: public OSRM servers. Search: Nominatim.
- Saved journeys are kept in the browser's local storage on each device.
- Times ignore live traffic.
- Installable: `manifest.webmanifest`, `sw.js` and `icons/` make it a web app that opens offline (maps and routing still need a connection).
- Android wrapper for Google Play: [android/](android/README.md).
- Plan for promotion and app-store release: [docs/PUBLISHING-SPEC.md](docs/PUBLISHING-SPEC.md).
