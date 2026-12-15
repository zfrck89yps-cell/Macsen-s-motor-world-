# Macsen’s Motor World

A landscape-first, touch-only vehicle playground for Macsen’s 8th-generation iPad. The game is built with **Phaser 3.90**, WebGL with Canvas fallback, Phaser’s integrated Matter.js physics, and Web Audio. All runtime code and artwork are hosted locally with the app.

## Car Wash

Choose a car, pickup, rescue vehicle or monster truck. Use the sponge, brush, foam, water, dryer, polish, paint and mud tools in any order. Tap, hold or rub with multiple fingers. Select a tool size and six paint colours. Paint directly onto the body with the brush. Wheels rotate during cleaning, rescue lights flash, and a clean vehicle triggers a celebration. Again restores the mud.

## Monster Track

The truck drives automatically. Tap or hold to boost, swipe up to jump, swipe down to roll, or use the large buttons. The course includes ramps, a guided loop, a bridge, a tunnel, mud, crates and barrels. Obstacles break on contact. Matter.js simulates the chassis, wheels, suspension constraints and terrain. A guided loop and automatic recovery keep play moving even if the truck overturns. Choose Dust, Rainbow, Bubbles, Stars or Glow for a continuous trail. Selecting an effect also gives an immediate burst. There are no lives, scores, timers or failure screens.

## Design and performance

Rendered vehicle and environment artwork is supplied as local WebP atlases with separate wheels. The scene uses particles, subtle impact shake and layered synthesized sound. The renderer is capped at 1440 × 1080 pixels and targets 60 FPS. Actual frame rate depends on the device and needs measurement on the physical iPad. Sound can be muted, and grown-up settings show the version and update control.

No ads, purchases, analytics or game accounts. The service worker precaches the game for offline use after an initial successful online load. iPad installation and offline play still require physical-device verification.

## Run and test

From the repository root:

```sh
node tests/check.cjs
python3 -m http.server 8000
```

Open `http://localhost:8000`. Service workers require HTTPS or localhost. The test checks the assets and simulates the scenes with Matter.js. Browser rendering and real touch behaviour require a browser or device test.

## Rebuild artwork

The checked-in WebP assets are ready to use. To regenerate them from the original rendered PNGs, install Pillow and numpy, then run `python3 scripts/prepare-art.py /path/to/generated_images`. The script expects the original image filenames containing the IDs listed in its vehicle and environment definitions. No build step is required to play.

## Publish

The GitHub Actions workflow publishes `main` to GitHub Pages. In Settings → Pages, set Source to GitHub Actions once. Open the HTTPS game address in Safari on the iPad, then Share → Add to Home Screen. Open it once online to populate the cache.

For a release, increment the version in `game.js` and `sw.js`. The grown-up settings update button checks for and activates a waiting service worker.

## Licences

Phaser is distributed under the MIT licence in `vendor/LICENSE.txt`. The test-only Matter.js copy is MIT-licensed in `tests/MATTER-LICENSE.txt`.
