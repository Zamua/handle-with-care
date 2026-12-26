# Handle With Care

A 3D action platformer for the browser, on laptop and phone.

Play: https://367csywk.hostthis.dev

`DESIGN.md` holds the design and **every spoiler**.

## Build

```
npm ci
pip install deflate   # packs tighter; without it the build still works, but gets another build number
node build.mjs        # makes dist/
```

The places, people and weapons are modeled and lit in Blender by the scripts in `bake/`. The results are in `public/`, so building does not need a bake.

## Tests

```
node dev/walk.mjs     # plays the first place from start to end, without a browser (3 minutes)
node dev/escape.mjs   # can he get out of the world, or stuck in it
```

More are in `dev/`. The tests with pictures need Playwright with Chromium.

## Versions

`node build.mjs` prints a build number made from the files. Release commits carry that number, and checking one out builds the same number again. Commits before the first release commit don't hold the large files in `public/*.bin`, so they show the code but can't be built.
