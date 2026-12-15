# Macsen’s Motor World

A landscape-first, touch-only vehicle playground for Macsen’s 8th-generation iPad. The game is built with **Phaser 3.90**, WebGL with Canvas fallback, Phaser’s integrated Matter.js physics, and Web Audio. All runtime code and artwork are hosted locally with the app.

## Car Wash

Choose a car, pickup, rescue vehicle or monster truck. Rub the textured mud with the sponge, brush or water. Mud thins gradually as you work. Tap the wash brushes to spin them. Paint with six colours on the body panels or wheel hubs, add stickers, and choose from eight wheel styles. Tap the front, middle or rear with the sponge for engine, horn or exhaust sounds.

## Monster Track

Choose Green Hills, Canyon or Snow Peaks. Each course has its own layout, jumps, loops, stars and a finish line. Hold Boost or touch the track to speed up, swipe up to jump and down to roll, or use the buttons. Collect stars along the way. The truck follows a continuous arcade path, so restarting always begins moving. Choose a trail effect while driving.

## Design and performance

Phaser 3 renders the game with WebGL and Canvas fallback. The track uses sampled arcade paths with explicit jump and loop sections. Vehicle artwork, panel masks, wheels, mud, backgrounds and original audio samples are local assets. The renderer is capped at 1440 × 1080 pixels. Physical iPad performance and touch behaviour still need device testing.

No ads, purchases, analytics or game accounts. The service worker precaches the game for offline use after an initial successful online load.

## Run and test

```sh
node tests/check.cjs
python3 -m http.server 8000
```

Open `http://localhost:8000`. Tests exercise wash controls with a rendering adapter and simulate all three course finishes and restarts. Real touch behaviour requires a device test.

## Rebuild assets

The checked-in assets are ready to use. With Pillow and numpy installed, use `scripts/prepare-art.py` with the original rendered PNG directory, then `scripts/prepare-v4.py`, `scripts/prepare-coats.py` and `scripts/prepare-audio.py` to rebuild the derived artwork and sounds. The new course backgrounds are included as WebP files.

## Publish

The GitHub Actions workflow publishes `main` to GitHub Pages. In Settings → Pages, set Source to GitHub Actions once. Open the HTTPS game address in Safari on the iPad, then Share → Add to Home Screen. Open it once online to populate the cache.

For a release, increment the version in `game.js` and `sw.js`. The grown-up settings update button checks for and activates a waiting service worker.

## Licences

Phaser is distributed under the MIT licence in `vendor/LICENSE.txt`. The retained test-only Matter.js copy is MIT-licensed in `tests/MATTER-LICENSE.txt`.
