# Macsen’s Motor World

A landscape-first, touch-friendly Phaser vehicle playground for iPad. The app is a static PWA deployed by GitHub Pages on pushes to `main`.

## Car Wash

Choose a vehicle and rub away the mud. The side brushes rotate when touched. The overhead nozzles spray rain or steam, and the surrounding wash bay responds to touches. Paint and racing decals are clipped to the body panels. Choose from six metallic wheel and tyre designs. Tapping the vehicle with any tool plays an exhaust, horn or engine sound according to the area touched. Mud thins over repeated rubbing. The brush and nozzle animations are aligned to the wash bay artwork.

## Monster Track

Choose a course from six illustrated previews. Each course has a separate truck, scenery and route. The truck follows the route automatically so a toddler can join in by tapping, holding or swiping. Boost, jump and roll controls are also available. The courses include jumps, continuous loop sections, stars and a finish. Select exhaust fire, nitro, rainbow, stars or dust for the truck’s trail.

## Development

Run `python3 -m http.server` in this directory and open the local address. Run `node tests/check.cjs` for the scene and course checks. The home screen caches a small set of files. Games and their assets load on demand. Use Grown-up settings → Download games for offline use to cache all courses and wash options in advance. Bump the version in `game.js` and `sw.js` when shipping changes.

Artwork is in `assets/`, and sound samples are in `sounds/`. The scripts in `scripts/` document asset preparation. `prepare-racers.py` accepts six transparent truck PNGs in course order and creates the body and rotating wheel sprites. Its default inputs and the new backgrounds in `prepare-v5.py` refer to the original generated images in the development workspace. The shipped assets are ready to use without those source images.

## Sticker artwork

The flag, flame, lightning, rocket, trophy and gear stickers use [Twemoji](https://github.com/jdecked/twemoji) graphics by Twitter and contributors, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The SVGs are in `assets/twemoji-*.svg`. The game uses resized WebP versions with added white sticker borders and shadows.

## Wash performance

Only the selected vehicle or wheel designs are downloaded. Mud uses a small opacity grid to track gradual removal and updates its texture at most about 30 times per second. `scripts/prepare-wash-v6.py` documents the preparation of the compact wash assets.
