# Reflasher Online

**Polar Bear's Subaquatic Odyssey** — a 3D browser game about a polar bear exploring procedurally generated underwater mazes.

Collect apples, use them as projectiles against sharks, and find the teleporter to descend through 100 levels. The game is written in TypeScript and uses Three.js. The browser loads the compiled JavaScript modules through an import map.

[![GameCover](GameCover.jpg)](https://zefir1990.github.io/Arctica-Game/)

## Story

As a result of the machine war, humanity lives in **Terra Central City**, surrounded by machines trying to break in. Humans fight to defend the last human city. **Reflashers** are a type of tech-wizard who can reprogram machines to help humans instead of acting as kill machines.

## Gameplay

- Swim through a procedural maze of floor and wall tiles.
- Collect apples to increase your ammunition.
- Fire apples to destroy sharks. Sharks also block movement.
- When apples run out, the bear switches to unlimited snowballs; each snowball hit has a 1 in 4 chance to remove the shark.
- Find the teleporter on each level to advance.
- Finish level 100 to restart the game from level 1.
- `music.mp3` loops continuously in the background.
- The UI language is detected from the browser: `ru` locales use Russian, everything else uses English.

## Controls

| Input | Action |
| --- | --- |
| Mouse drag | Move the bear; a virtual joystick appears at the press point |
| Touch drag | Move the bear; a virtual joystick appears at the touch point |
| Attack button | Fire an apple, or a snowball when apples run out |
| Double tap / double click | Fire an apple, or a snowball when apples run out |

The joystick direction sets the bear's target heading. The bear turns toward it by a limited angle each step and walks along its current facing, so dragging sideways arcs the bear instead of strafing. It moves faster and turns quicker the farther the joystick handle is dragged from the center, up to the maximum at the joystick edge. The attack button appears in the lower-left corner during gameplay. After the company splash the game starts immediately behind the `GameCover.jpg` curtain: the cover blocks input while the level loads behind it and disappears after 5 seconds regardless of load progress. Tap or click the Zefir logo during the company splash to open <https://zefir1990.space> in a new tab.

## Tech stack

- [Three.js](https://threejs.org/) `r162dev` — WebGL rendering, GLTF and HDR loading, CSS3D overlays, orbit debug camera.
- TypeScript compiled to native JavaScript ES modules.
- Draco decoder for compressed GLTF assets.

The browser requires no bundler. TypeScript and the Three.js declarations are development dependencies.

## Building

Install development dependencies and compile the source from the project root.

```bash
npm ci
npm run build
```

Edit files in `src/`. The compiler writes browser modules to `build/`, alongside the vendored Three.js distribution. The compiled modules are included in the repository for static hosting.

## Running locally

The game must be served over HTTP(S). Opening `index.html` directly with `file://` will not work because browsers block module and asset loading from file origins.

`index.html` upgrades `http://` pages to `https://` in production, but `localhost` and `127.0.0.1` are exempt, so a local static server works directly.

With Caddy, Python, and Rust with Cargo installed, start both local servers from the project root.

```bash
python RunCaddy.py
```

The launcher starts Caddy on port 8080 and the Rust game server on port 8081. Select Multiplayer in the main menu to connect. Press Ctrl+C to stop both servers.

You can also use Python's built-in server:

```bash
python -m http.server 8080
```

or

```bash
npx http-server . -p 8080
```

Then open <http://localhost:8080/>.

A WebGL-capable browser is required.

## Unit tests

Run the build and unit tests from the project root with a current Node.js release.

```bash
npm test
```

The tests use Node's built-in test runner. To test an existing build, run `node --test`.

## WebSocket game server

`WebsocketsGameServer` is a browser client. After the company splash, choose Singleplayer or Multiplayer in the main menu. Multiplayer defaults to port 8081 on the page hostname, using `ws://` for HTTP and `wss://` for HTTPS. Pass a WebSocket URL in the `server` query parameter to override the endpoint.

The [Rust game server](rust-server/README.md) implements this protocol. The Python launcher starts it automatically. To run it separately, use `cargo run --manifest-path rust-server/Cargo.toml`.

Messages are JSON text. Requests include `type: "request"`, a numeric `id`, `method`, and `parameters`. The methods are `registerNewGameUser` with `{ "name": "Bear" }` and `getMap` with `{ "mapId": "Terra-Central-City" }`. Reply with `{ "type": "response", "id": 0, "result": ... }` or `{ "type": "error", "id": 0 }` using the request identifier.

Registration results are `{ "type": "OK" }` or `{ "type": "Fail", "message": "..." }`. Map results contain a `tiles` object keyed by the same coordinate strings used by `GameMap`, such as `"0-0"`. Each tile contains `isSolid` and an `entity` string from `GameMapTileEntity`.

The client sends `{ "type": "applyHeroPosition", "position": { "x": 0, "y": 0, "z": 0 } }` when the hero moves. The service sends `{ "type": "gameObjects", "objects": [{ "name": "Bear", "position": { "x": 0, "y": 0, "z": 0 } }] }` to replace the current object snapshot.

## Project structure

```text
Arctica-Game/
├── index.html                  Entry point, import map, DOM overlays
├── Style.css                   Page, HUD, splash, and GUI styles
├── GameCover.jpg               Fullscreen loading curtain cover
├── CompanyLogo.jpg             Company splash logo
├── music.mp3                   Looping background music
├── RunCaddy.py                Local Caddy and Rust server launcher
├── src/                        TypeScript game source
├── tests/                      Node.js unit tests
├── tsconfig.json               TypeScript compiler settings
├── assets/                     Models, textures, skyboxes, credits
│   ├── *.model.glb             Game models
│   ├── *.texture.jpg           Texture atlases and UI images
│   ├── *.skybox.*              Cube-map faces and HDR environments
│   └── CREDITS.md              Asset attribution
└── build/
    ├── Main.js                 Game bootstrap
    ├── GameLoop.js             Animation frame scheduling and timing
    ├── GameServer.js           Abstract game server base class
    ├── GameObject.js           Named object with a three-dimensional position
    ├── Translation.js          Abstract translated string getters
    ├── TranslationFactory.js   Client language selection
    ├── EnglishTranslation.js  English messages
    ├── RussianTranslation.js  Russian messages
    ├── SinglePlayerGameServer.js   On-demand map generation, caching, and game objects
    ├── Context.js              Application context and state machine
    ├── StateName.js            Game state names
    ├── SceneController.js      Three.js scene, renderers, models, CSS3D
    ├── MapController.js        Tile queries and updates
    ├── MapGenerator.js         Procedural tile and teleport generation
    ├── MapAdapter.js           Grid-to-3D scene synchronization
    ├── InGameState.js          Gameplay state
    ├── ...                     States, commands, physics, utilities
    └── three/                  Trimmed Three.js distribution
        ├── three.module.js
        └── examples/jsm/       Only used addons and the Draco decoder
```

## Architecture

The game is a small state machine driven by `Context`:

```text
CompanyLogoState
  → MainMenuState
  → InGameState
  ↺ level 1 after level 100
```

- `Context` owns the canvas, renderer, scene controller, background music, current state, and game server supplied to `start()`. It sets itself as the server's weak delegate and passes the server to state initialization.
- `SceneController` wraps Three.js: renderers, camera, lights, models, animations, picking, and CSS3D objects.
- `GameCover` shows the `GameCover.jpg` curtain for 5 seconds while `InGameState` loads the level behind it.
- `MapController` owns the logical tile grid and handles tile queries and updates.
- `MapGenerator` generates regions, rooms, entities, and teleport paths in the grid.
- `MapAdapter` mirrors the logical grid into 3D scene objects and removes tiles outside the visible region.
- `SimplePhysicsController` performs raycast-based collision checks for movable objects.
- `DecorControls` and the `SceneObjectCommand*` classes provide small command-based animations.

The visible map area is derived from the camera frustum's intersection with the ground plane, so generated and rendered tiles follow the camera position and viewport. The main loop is capped at roughly 60 FPS in `build/Main.js`.

## Assets and naming

Assets are resolved by name through `build/Paths.js`:

| Kind | Convention |
| --- | --- |
| Model | `<name>.model.glb` |
| Texture | `<name>.texture.jpg` |
| Skybox face | `<name>.skybox.<face>.texture.jpg` (front, back, left, right, top, bottom) |
| Skybox environment | `<name>.skybox.environment.hdr` |

Model and texture stems are referenced from code; the suffix and extension are added by `Paths`.

Current skyboxes:

- `space.demensdeum.arctic.black`

The company splash shows the root-level `CompanyLogo.jpg` with `object-fit: contain`, so it keeps its aspect ratio. The game then starts behind the root-level `GameCover.jpg` curtain, which is shown fullscreen over the WebGL canvas while the level assets load.

The Draco decoder lives at `build/three/examples/jsm/libs/draco/`. Keep those files: compressed GLB assets require the decoder.

## Development notes

- `build/three/` is intentionally trimmed to the addons the game imports. When adding a Three.js addon, copy it from the same Three.js version (`r162dev`) and keep its relative imports intact.
- `build/Runtime.js` defines a no-op `debugPrint`. Uncomment its `console.log` to enable logging.
- The debug flag is read in `build/Main.js` as `options.debugEnabled === "true"`. Pass options to `main(...)` if you need `Context` to print errors instead of showing alerts.
- `InGameState` exposes itself as `document.__global_arctica_inGameState`; `fireProjectile()` and level state can be inspected from the browser console.
- Gameplay tuning values live in `build/InGameState.js` (`lastLevel`, `applesCount`, `snowballSharkRemoveProbability`) and `build/Options.js` (`roomSizeLimit`).

## Known issues

- `InGameState` passes `space.demensdeum.failback.texture.png` to `addBoxAt`, while `addBoxAt` appends `.texture.jpg`. The default `space.demensdeum.failback` texture is the one actually used.
- The version label in `index.html` contains a `<Version>` placeholder.

## Credits

- Asset attribution: see [`assets/CREDITS.md`](assets/CREDITS.md).
- Three.js — MIT, see `build/three/LICENSE`.
