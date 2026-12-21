# Rust game server

The server implements the JSON WebSocket protocol described in the root README. It keeps connected players and maps in memory and broadcasts object snapshots when players register, move, or disconnect.

## Run

Install Rust with Cargo, then run from the repository root.

The root `RunCaddy.py` launcher also starts this server when Caddy, Python, and Cargo are installed.

```powershell
cargo run --manifest-path rust-server/Cargo.toml
```

The default endpoint is `ws://127.0.0.1:8081/`. Set `GAME_SERVER_ADDRESS` to change the listening address.

Serve the browser game as described in the root README and select Multiplayer in the main menu. Use the `server` query parameter to override the default endpoint. An HTTPS deployment needs a WebSocket endpoint served over `wss://`, such as through a TLS reverse proxy.

## Verify

```powershell
cargo test --manifest-path rust-server/Cargo.toml
```

Maps are deterministic by identifier and bounded to a 65-by-65 tile area. A corridor connects the starting position to the teleport. The server currently shares one object list across levels. Apple and shark removal remains local to each browser.
