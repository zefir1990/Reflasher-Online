# AGENTS.md

## Project

Arctica Game is a static 3D browser game written in TypeScript and compiled to native JavaScript ES modules. It uses a trimmed Three.js distribution and no bundler.

The entry point is `index.html`, which loads `build/main.js` through an import map.

Edit TypeScript sources in `src/`. Run `npm ci` to install development dependencies and `npm run build` to compile into `build/`. Commit the generated browser modules alongside their sources.

Do not use explicit or inferred unrestricted types in game source. The build checks for them with `scripts/check-types.mjs`.

## Project Structure

```text
index.html              Browser entry point and import map
style.css               Page and interface styles
src/                    TypeScript game source
build/                  Compiled browser modules and vendored Three.js
build/three/            Three.js and its required addons and Draco decoder
assets/                 Models, textures, skyboxes, and credits
tests/                  Node.js unit tests
scripts/check-types.mjs  TypeScript type checks
tsconfig.json           TypeScript compiler configuration
package.json            Build and test commands
package-lock.json       Locked development dependencies
run_caddy.py            Local Caddy launcher
```

Edit modules in `src/` and run `npm run build` to update their JavaScript counterparts in `build/`. Keep the vendored files under `build/three/` unchanged unless the task requires them.

## Running And Verification

Serve the project over HTTP from the repository root:

```bash
python -m http.server 8080
```

or

```bash
npx http-server . -p 8080
```

Open <http://localhost:8080/>.

Run the native Node.js unit tests from the repository root.

```bash
npm test
```

Tests live in `tests/` and use `node:test` and `node:assert`. Keep tests independent and control randomness when testing procedural generation. Add or update tests when changing map behavior.

`npm test` checks types, compiles the game, and runs the tests against the compiled modules. Use `node --test` to run tests against an existing build.

| Test file | Coverage |
| --- | --- |
| `tests/gameServer.test.mjs` | Abstract server construction and the `getMap(mapId)` contract |
| `tests/mapController.test.mjs` | Tile queries, footprint collision checks, and entity removal |
| `tests/mapGenerator.test.mjs` | Region bounds, existing tiles, random entities, rooms, and teleport paths |

After changes affecting the browser game, verify the game in a browser and inspect the console. The known favicon 404 is pre-existing.

Useful checks:

- The canvas fills the viewport and updates on window resize and orientation change.
- The company splash renders `CompanyLogo.jpg` centered with its aspect ratio preserved; tapping or clicking it opens `https://zefir1990.space` in a new tab.
- The game starts right after the company splash and shows `GameCover.jpg` over the WebGL canvas while the level loads.
- The cover blocks input, keeps filling the viewport after window resize and orientation change, and disappears after 5 seconds.
- Mouse drag shows the joystick and moves the bear.
- Touch drag shows the joystick and moves the bear.
- The bear turns toward the joystick direction gradually and walks along its current facing, so sideways drags arc the bear instead of strafing.
- Double click (mouse) and double tap (touch) fire an apple, then a snowball once apples run out.
- Background music starts automatically or on the first pointer or key press, and loops without stopping.
- The bear cannot pass through walls, sharks, or unknown tiles.
- The point light never enters walls, the bear, or other objects.
- Shadows remain visible near walls.

## Architecture

The game uses a small state machine:

```text
CompanyLogoState -> InGameState -> InGameState restarts at level 1 after level 100
```

Key modules in `src/` (compiled counterparts live in `build/`):

- `main.ts` starts the game and the animation loop.
- `context.ts` owns the canvas, scene controller, background music, translator, and current state.
- `backgroundMusic.ts` loops `music.mp3` and resumes playback on the first pointer or key press if autoplay is blocked.
- `sceneController.ts` wraps Three.js renderers, models, lighting, shadows, CSS3D overlays, and camera-based visible tile bounds.
- `gameCover.ts` shows the `GameCover.jpg` curtain for 5 seconds.
- `gameServer.ts` defines the abstract server interface, including `getMap(mapId)` returning a `GameMap`.
- `mapController.ts` owns the logical tile grid and handles tile queries and updates.
- `mapGenerator.ts` generates procedural regions, rooms, entities, and teleport paths.
- `mapAdapter.ts` mirrors visible map tiles and entities into the 3D scene.
- `inputController.ts` handles mouse and touch input.
- `virtualJoystick.ts` renders the virtual joystick.
- `inGameState.ts` contains gameplay rules, movement, lighting, and level transitions.
- `paths.ts` defines asset naming and extensions.

## Conventions

- Use TypeScript ES modules and browser-native APIs.
- Do not add dependencies unless explicitly requested.
- Do not add code comments. Use self-documenting names and small methods.
- Prefer clean code, single responsibility, decomposition, DRY, and established design patterns.
- Use full variable and method names.
- Keep `README.md` accurate when changing architecture, controls, assets, or setup.
- Update `AGENTS.md` whenever the project architecture, directory structure, or module responsibilities change.
- Keep changes consistent with the existing TypeScript style and rebuild generated JavaScript.
- Do not edit vendored Three.js modules unless the task requires it.

## Assets

Assets are resolved through `build/paths.js`:

| Kind | Convention |
| --- | --- |
| Model | `<name>.model.glb` |
| Texture | `<name>.texture.jpg` |
| Skybox face | `<name>.skybox.<face>.texture.jpg` |
| Skybox environment | `<name>.skybox.environment.hdr` |

The company splash shows the root-level `CompanyLogo.jpg` in a fullscreen flex container with `object-fit: contain`; the image is wrapped in a link to `https://zefir1990.space`. The game then starts behind the root-level `GameCover.jpg` in a fullscreen `.gameCover` image with `object-fit: cover` while the level assets load.

Keep the Draco decoder at `build/three/examples/jsm/libs/draco/`. Compressed GLB assets require it.

## Important Invariants

- Do not reintroduce dat.GUI or Eruda.
- The renderer uses `visualViewport` dimensions and listens for `resize`, `orientationchange`, and `visualViewport.resize`.
- The virtual joystick is visible while a primary pointer (mouse, touch, or pen) is pressed in the game area and hidden otherwise.
- The point light must remain outside solid tiles, entity tiles, the bear, and other scene objects.
- The shadow camera uses a near plane of `0.01`; do not raise it without checking shadows near walls.
- Map visibility is derived from the camera frustum, not a fixed region.
- Collision uses the hero footprint with `InGameState.heroCollisionHalfSize`.
- Map generation never overwrites existing tiles, so rendered walls, apples, sharks, and teleports stay in sync with collision and pickup state.
- Completing level 100 restarts the game at level 1; there is no end video.
- Apples are ammunition: each shot consumes one apple, and an apple hit removes the shark. At zero apples the bear fires unlimited snowballs, and each snowball hit removes the shark with a 25 percent chance.
- `SceneController` reuses one `GLTFLoader` and one `DRACOLoader`; never create a loader per model, because each Draco decoder allocates a WASM instance and exhausts memory.
- The game starts immediately after the company splash; `GameCover.jpg` covers the WebGL canvas, blocks input, and hides after 5 seconds regardless of load progress.
- `music.mp3` loops forever through every state and starts on the first user gesture when autoplay is blocked.
- `index.html` redirects HTTP to HTTPS except on localhost and 127.0.0.1.
- iOS pinch zoom and native double-tap zoom are intentionally disabled; the game's own double press fires apples.

## Git And Deployment

Git is installed at `C:\git\cmd\git.exe` and is not on PATH.

When asked to commit and push:

```powershell
C:\git\cmd\git.exe add -A
C:\git\cmd\git.exe commit -m "Short descriptive message"
C:\git\cmd\git.exe push origin main
```

When asked to deploy to GitHub Pages, fast-forward `gh-pages` to `main`:

```powershell
C:\git\cmd\git.exe checkout gh-pages
C:\git\cmd\git.exe merge --ff-only main
C:\git\cmd\git.exe push origin gh-pages
C:\git\cmd\git.exe checkout main
```

The deployed site is <https://zefir1990.github.io/Arctica-Game/>.
