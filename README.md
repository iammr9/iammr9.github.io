# Null Transfer

A short, standalone pixel horror test for iammr9. Open `index.html` directly or serve the folder as a static site. `bio.html` still opens the profile. No install or build is needed to play.

![Return to the concourse, native 1920 × 1080 capture](docs/return.png)

[Native 972 × 627 crop of the same scene](docs/door.png)

The opening is deliberately black for a second. Press E when the doorway appears. A/D or the arrow keys move, E interacts, holding Space reveals the signal layer and Escape pauses. You can also click the floor, tap a diamond to approach it or toggle Trace on screen. During a menu, use arrows and Enter. Audio and reduced effects are in Pause. Settings stay on the device. The run itself resets on reload.

## Room progression

1. In the concourse, match the gate number above the seats to the routing console. Return to the central passage.
2. Trace the terminal hall and disconnect the screen reading 1 three times. The signal moves after every correct choice. Leave through the right door.
3. Walk left across the reservoir. Amber gives a warning. Stop before red. Movement during red returns you to the last column. When using a pointer, tap again to continue after the light clears.
4. Return to the concourse and step between the sisters. Inspect the signals, replay or open the profile.

## Content and rendering

The current dialogue is limited to navigation hints. Replace `talk()` and the spot data in `liminal/scenes.js` to add story content. `liminal/game.js` handles input, state, checkpoints, menus and transitions. `liminal/paint.js` handles the pixel camera, animated portal, actors, reflections, lighting and signal effects. No prior story scripts are loaded.

The game keeps a logical 480 × 270 coordinate system and draws to the display resolution up to 3072 × 2160. The room textures are 1672 × 941 WebP files. Browsers with data saving enabled receive 836 × 471 backgrounds with a shared 240-colour palette. Cast members, portraits and the smaller room plates were processed with [Defauxel](https://github.com/pixelGQ/defauxel/tree/adaaefd6a4ad29b8c3b8ce0287f1d76e94375841). The same character illustration supplies both sprite and portrait. The sound bed and two cues were edited from generated ambience and effects.

Original processing settings for the corresponding source images are below. The processed sprite inputs are checked in under `tools/sprites`. The original large source plates are outside the website.

```sh
python defauxel.py s0.png s1.png s2.png --grid 2 --slack 0.04 --keep-background --colours 240 --apart 0.011 -o rooms --scale 1
python defauxel.py s3.png --layout 3x1 --cell 2.5 --names visitor,elder,younger --colours 224 --apart 0.011 -o bodies --scale 1
python defauxel.py s3.png --layout 3x1 --cell 2 --names visitor,elder,younger --colours 240 --apart 0.009 -o faces --scale 1
python defauxel.py s4.png --layout 2x1 --cell 2 --names watcher,veil --colours 160 --apart 0.014 -o ghosts --scale 1
```

Each of the six lossless WebP sheets has two rows of eight cels. The human sheets use 192 × 424 cells with a foot anchor at (96,412). The ghost sheets use 280 × 664 cells with a reference point at (140,642). A full walk cycle spans 56 world units. The sprite builder produces a contact sheet for inspection.

## Developer checks

Use Node.js with sharp 0.35.6 and playwright-core 1.66.1 installed in the project's module search path. The tests use an installed Chrome browser.

```sh
node tools/sprites/build.cjs
python -m http.server 8421 --bind 127.0.0.1
```

In a second terminal, run each test from the repository root.

```sh
node tools/qa/test.cjs
node tools/qa/touch.cjs
```

The desktop test uses a 1920 × 1080 viewport. It verifies the backing store, exercises failures, samples animation timing and saves lossless screenshots without rescaling. The second test opens the file directly in a touch viewport with reduced motion enabled. Both write review images under `tools/qa`.
