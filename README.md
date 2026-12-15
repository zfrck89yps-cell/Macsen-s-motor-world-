# Macsen’s Motor World

A landscape-first, touch-friendly Phaser vehicle playground for iPad. The app is a static PWA deployed by GitHub Pages on pushes to `main`.

## Car Wash

Choose a vehicle and rub away the mud. The side brushes rotate when touched. The overhead nozzles spray rain or steam, and the surrounding wash bay responds to touches. Paint and racing decals are clipped to the body panels. Choose from six metallic wheel and tyre designs. Tapping the vehicle with the sponge plays an exhaust, horn or engine sound according to the area touched.

## Monster Track

Choose a course from six illustrated previews. Each course has a separate truck, scenery and route. The truck follows the route automatically so a toddler can join in by tapping, holding or swiping. Boost, jump and roll controls are also available. The courses include jumps, continuous loop sections, stars and a finish. Select exhaust fire, nitro, rainbow, stars or dust for the truck’s trail.

## Development

Run `python3 -m http.server` in this directory and open the local address. Run `node tests/check.cjs` for the scene and course checks. The service worker caches the game for offline use after the first online load. Bump the version in `game.js` and `sw.js` when shipping changes.

Artwork is in `assets/`, and sound samples are in `sounds/`. The scripts in `scripts/` document asset preparation. `prepare-racers.py` accepts six transparent truck PNGs in course order and creates the body and rotating wheel sprites. Its default inputs and the new backgrounds in `prepare-v5.py` refer to the original generated images in the development workspace. The shipped assets are ready to use without those source images.
