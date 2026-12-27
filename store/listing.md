# Whichway: Google Play store listing

Text entered in Play Console on 9 December 2026. Images in this folder are for upload on the listing page.

| File | Play Console slot |
|---|---|
| `icon-512.png` | App icon |
| `feature-graphic-1024x500.png` | Feature graphic |
| `phone-1-compare.png`, `phone-2-shape.png`, `phone-3-saved.png` | Phone screenshots |
| `video-thumbnail-1280x720.jpg` | YouTube video thumbnail for the promo video |
| `whichway-promo.mp4` | Upload to YouTube (public or unlisted, ads off), then paste the YouTube link into Video |

Retake the phone screenshots with `node store/make-phone-shots.mjs` (needs only Node 22 and Chrome). `make-images.js` makes the icon and feature graphic (Playwright; its paths assume the cloud build workspace and need adjusting to run elsewhere; its phone screenshots are for the layout before 0.6.0). The video is made by `make-video.js` filming `video-page.html`, then joined with ffmpeg.

## Short description

Plan a drive, compare different routes side by side, and save your journeys.

## Full description

Whichway is a route planner for people who want to choose their own road.

Set a start and a destination by searching or by tapping the map. Then shape the route: tap the map to add a point it must pass through, drag any point to move it, and watch the time and distance update.

Want to compare? Add a second or third route, send each one a different way, and see them together on the map in different colours, each with its time, its distance, and how it compares with the fastest.

When you have chosen, save the journey by name to bring it up later, or hand the route to Google Maps for turn-by-turn navigation.

• Tap the map to add, move or remove points on a route
• Compare up to eight routes for the same journey
• Time and distance for every route, and the difference from the fastest
• Save journeys by name on your phone
• Open the chosen route in Google Maps
• Start from where you are with one tap, or search, or tap the map
• Miles or kilometres, and it works for journeys anywhere in the world
• In English, French, German, Spanish, Italian, Dutch, Polish and Portuguese
• Send the route to Google Maps, HERE WeGo or a GPX file (OsmAnd) for turn-by-turn directions. Waze and Apple Maps cannot take a route from another app, so Whichway gives you the points as a list to add there by hand; it will not be a perfect match
• No account, no adverts, no tracking

Good to know: journey times do not include live traffic. Maps and routing need an internet connection. Map data © OpenStreetMap contributors.

## Declarations made in Play Console

- Category: Maps & Navigation. Contact: hollingham.apps@gmail.com.
- Privacy policy: https://newbroman.github.io/route-planner/privacy.html
- Terms of use: https://newbroman.github.io/route-planner/terms.html (drafted 9 Dec 2026, not reviewed by a lawyer)
- No ads. No advertising ID. No sign-in. Target audience 18 and over.
- Not a government, financial or health app.
- From 0.7.0, to change before that version is released: in-app purchases yes; Data safety adds Purchase history (collected, not shared, optional, app functionality), as Forest Toolkit.
- In-app products, to create once a build with billing is on Play: `supporter_small`, `supporter_medium`, `supporter_large`. One-time, consumed, unlock nothing. Agreed by Martin, 27 December: Supporter £1.99, Friend £4.99, Patron £9.99 (`store/products.json`, sent by the Supporter products workflow).
- Data safety: App activity (in-app search history, other user-generated content) collected and shared, required, for app functionality, encrypted in transit. No account creation.
