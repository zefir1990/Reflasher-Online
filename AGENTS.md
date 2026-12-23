# AGENTS.md

## Project

Reflasher Online is a static 3D browser game written in TypeScript and compiled to native JavaScript ES modules. It uses a trimmed Three.js distribution and no bundler.

The entry point is `index.html`, which loads `build/Main.js` through an import map.

Edit TypeScript sources in `src/`. Run `npm ci` to install development dependencies and `npm run build` to compile into `build/`. Commit the generated browser modules alongside their sources.

Do not use explicit or inferred unrestricted types in game source. The build checks for them with `scripts/CheckTypes.mjs`.

## Project Structure

```text
index.html              Browser entry point and import map
Style.css               Page and interface styles
src/                    TypeScript game source
build/                  Compiled browser modules and vendored Three.js
build/three/            Three.js and its required addons and Draco decoder
assets/                 Models, textures, skyboxes, and credits
tests/                  Node.js unit tests
scripts/CheckTypes.mjs  TypeScript type checks
tsconfig.json           TypeScript compiler configuration
package.json            Build and test commands
package-lock.json       Locked development dependencies
RunCaddy.py            Local Caddy and Rust server launcher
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

The separate `rust-server/` crate implements the WebSocket service. Run `cargo test --manifest-path rust-server/Cargo.toml` to verify it. Its README describes startup and browser configuration.

| Test file | Coverage |
| --- | --- |
| `tests/GameServer.test.mjs` | Abstract server construction and the `getMap(mapId)` contract |
| `tests/GameObject.test.mjs` | Object name and three-dimensional position |
| `tests/SinglePlayerGameServer.test.mjs` | Map generation, caching, game object retrieval, and user registration |
| `tests/WebsocketsGameServer.test.mjs` | WebSocket requests, map decoding, position updates, and disconnection |
| `tests/GameObjectsSceneSynchronizer.test.mjs` | Scene models added, moved, rotated, and removed from server snapshots |
| `tests/GameLoop.test.mjs` | Frame timing and stopping when the context stops |
| `tests/MapController.test.mjs` | Tile queries, footprint collision checks, and entity removal |
| `tests/MapGenerator.test.mjs` | Region bounds, existing tiles, random entities, rooms, and teleport paths |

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
CompanyLogoState -> MainMenuState -> InGameState
InGameState restarts at level 1 after level 100
```

Key modules in `src/` (compiled counterparts live in `build/`):

- `Main.ts` starts the game.
- `GameLoop.ts` schedules animation frames and steps the game at up to 60 FPS.
- `Main.ts` resolves the canvas and translation, creates `Context`, and starts the company logo state.
- `Context.ts` owns the scene controller, background music, and current state.
- `MainMenuState.ts` presents Singleplayer and Multiplayer buttons and creates the selected game server.
- `StateName.ts` defines the names used by game states.
- `BackgroundMusic.ts` loops `music.mp3` and resumes playback on the first pointer or key press if autoplay is blocked.
- `SceneController.ts` wraps Three.js renderers, models, lighting, shadows, CSS3D overlays, and camera-based visible tile bounds.
- `GameCover.ts` shows the `GameCover.jpg` curtain for 5 seconds.
- `GameServer.ts` defines connection, map retrieval, game object retrieval, hero position and rotation updates through `applyHeroUpdates`, and user registration. Map retrieval and registration may return promises.
- `GameServer.enterMap` moves the player to a map. The Flypod menu in `FlypodButton.ts` offers Battleground travel and cancellation. The Rust world sends each player objects from their current map.
- `InGameState` receives the game server in its constructor and implements `GameServerDelegate`. The server holds the delegate through a `WeakRef` and reports connection and disconnection through the delegate.
- `GameServerRequestResponse.ts` defines the `OK` and `Fail` response variants. The `Fail` variant includes a message.
- `GameObject.ts` defines a named object with a `GameVector3D` position, `GameQuaternion` rotation, and `GameObjectType`. Heroes use the bear model, robots use the robot model, and Flypods use the shark model. `HeroUpdate.ts` carries the position and rotation to the server.
- `MapTravelButton.ts` positions camera-facing CSS3D buttons above travel pads and opens their destination menus.
- Single-player and the Rust multiplayer world include a Flypod in Terra Central City and a Return Pod in Battleground near the origin. The Return Pod travels to Terra Central City.
- `Translation.ts` defines abstract string getters for translated messages, including server request errors. `GameServer` receives the selected translation through its constructor.
- `TranslationFactory.ts` selects English or Russian from client language preferences, defaulting to English.
- `Context.ts` receives the selected translation from `Main.ts`.
- `SinglePlayerGameServer.ts` generates maps on demand, caches them by identifier, and holds the game object collection.
- `TestRobotMovement.ts` moves the test robot in a half-cell-radius circle starting at the origin and reverses it at blocked tiles. The Rust world runs the same movement on a 50 ms simulation interval.
- `WebsocketMessageType.ts` and `GameServerRequestMethod.ts` define the WebSocket protocol message names and request methods.
- `WebsocketsGameServer.ts` connects to a remote server using the browser WebSocket API. `GameServerProtocol.ts` decodes server messages into game objects and maps.
- `rust-server/src/` contains the Rust WebSocket service, shared game world, protocol models, and deterministic map generator. The browser selects remote mode through the `server` query parameter.
- `MapController.ts` owns the logical tile grid and handles tile queries and updates.
- `MapGenerator.ts` generates procedural regions, rooms, entities, and teleport paths.
- `MapAdapter.ts` mirrors visible map tiles and entities into the 3D scene.
- `InGameState.ts` updates world-space game object labels from server positions. `SceneController.ts` creates textured scene objects and aligns them with the camera.
- `GameObjectsSceneSynchronizer.ts` mirrors non-player game objects into the scene as bear models.
- `InputController.ts` handles mouse and touch input.
- `VirtualJoystick.ts` renders the virtual joystick.
- `InGameState.ts` registers a randomly named player during initialization, stores the name in `currentPlayerGameObjectName`, and loads `Terra-Central-City` from the server.
- `Paths.ts` defines asset naming and extensions.

## Conventions

- Use TypeScript ES modules and browser-native APIs.
- Semicolons are optional in JavaScript and TypeScript.
- Use PascalCase for project source filenames and matching compiled modules. Name test files after the class they test.
- Do not add dependencies unless explicitly requested.
- Do not add code comments. Use self-documenting names and small methods.
- Prefer clean code, single responsibility, decomposition, DRY, and established design patterns.
- Use full variable and method names.
- Keep `README.md` accurate when changing architecture, controls, assets, or setup.
- Update `AGENTS.md` whenever the project architecture, directory structure, or module responsibilities change.
- Keep changes consistent with the existing TypeScript style and rebuild generated JavaScript.
- Do not edit vendored Three.js modules unless the task requires it.

## Assets

Assets are resolved through `build/Paths.js`:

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
