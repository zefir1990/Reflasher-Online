# Reflasher Online

A 3D browser **Man vs Machine** action RPG MMO set in **Terra Central City**.

[![GameCover](GameCover.jpg)](https://zefir1990.space)

## Story

As a result of the machine war, humanity lives in **Terra Central City**, surrounded by machines trying to break in. Humans fight to defend the last human city. **Reflashers** are a type of tech-wizard who can reprogram machines to help humans instead of acting as kill machines.

## Tech Stack

- **Game Engine:** Flame Steel Engine 2
- **Client:** TypeScript, Three.js (WebGL, GLTF, HDR, CSS3D, Draco decoder), native JavaScript ES modules
- **Multiplayer Server:** Rust (`rust-server`) with WebSockets and HTTP API
- **Master Panel:** Rust (`ReflasherMasterPanel`) with `iced` GUI
- **Local Hosting:** Caddy via `RunCaddy.py`
- **Testing:** Node.js built-in test runner (`npm test`) and Cargo tests (`cargo test`)
