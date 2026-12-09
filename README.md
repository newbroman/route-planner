# Route Planner

A single-page driving route planner. Set a start and destination by searching or tapping the map, tap to add points a route must pass through, compare several routes by time and distance, save journeys by name, and hand the chosen route to Google Maps.

Live page: https://newbroman.github.io/route-planner/

- Everything is in `index.html` (vanilla JS, Leaflet from cdnjs).
- Map: OpenStreetMap tiles. Routing: public OSRM servers. Search: Nominatim.
- Saved journeys are kept in the browser's local storage on each device.
- Times ignore live traffic.
