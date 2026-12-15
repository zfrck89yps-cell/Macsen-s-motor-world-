# Macsen’s Motor World

A touch-first, offline-capable vehicle playground for iPad. Built with plain HTML, CSS, JavaScript and original SVG illustrations. No account, ads or external game assets are required to play.

## Games

- **Car Wash** — choose a car, pickup, rescue vehicle or monster truck. Tap, hold or rub with the sponge, brush, foam, water, dryer, polish, paint and mud tools. Pick a colour to repaint. Tap Again to restore the mud.
- **Monster Track** — tap the track to drive, or use Jump and Roll. Choose a vehicle and colour. Ramps launch the truck automatically. There are no lives, timers or failure states.

## Implementation

The first release uses original SVG artwork, native pointer events and a lightweight animation loop for ramps and stunts. It runs without a game-engine download or external assets. Multiple touches are supported in the wash bay.

## Run locally

From this directory run `python3 -m http.server 8000` and open `http://localhost:8000`. Service workers require HTTPS or localhost.

## Publish

The GitHub Pages workflow publishes the app from `main`. If Pages is not enabled automatically, open the repository's Settings → Pages and set Source to GitHub Actions, then rerun the workflow.

On the iPad, open the published HTTPS address in Safari, then choose Share → Add to Home Screen. Open it once while online to cache the game for offline use.

## Updating

Change the version in `sw.js` whenever app files change. The service worker caches the full app for offline play. A waiting update can be activated by closing and reopening the app after the browser has checked for updates, or by sending `ACTIVATE_UPDATE` to the waiting worker.

## Checks

Run `node tests/smoke.cjs` to check the main navigation and interaction paths using a lightweight DOM simulation. Browser and physical iPad testing remain necessary for touch, audio, performance and offline installation.
