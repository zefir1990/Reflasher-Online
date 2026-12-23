mod game_world;
mod map_generator;
mod model;
mod server;
#[cfg(test)]
mod tests;
#[cfg(test)]
mod websocket_tests;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let address = std::env::var("GAME_SERVER_ADDRESS").unwrap_or_else(|_| "127.0.0.1:8081".into());
    let master_api_key = std::env::var("server-master-api-key")
        .ok()
        .or_else(|| read_env_key("server-master-api-key"));
    let listener = tokio::net::TcpListener::bind(&address).await?;
    println!("Game server listening on ws://{}", listener.local_addr()?);
    let server = server::Server::default().with_master_api_key(master_api_key);
    tokio::spawn(server.clone().run_simulation());
    axum::serve(listener, server.clone().router())
        .with_graceful_shutdown(server.shutdown_signal())
        .await
}

fn read_env_key(key: &str) -> Option<String> {
    for path in [".env", "../.env"] {
        let Ok(content) = std::fs::read_to_string(path) else {
            continue;
        };
        for line in content.lines() {
            let line = line.trim();
            if line.is_empty() || line.starts_with('#') {
                continue;
            }
            if let Some((name, value)) = line.split_once('=')
                && name.trim() == key
            {
                let value = value.trim().trim_matches('"').trim_matches('\'');
                if !value.is_empty() {
                    return Some(value.to_string());
                }
            }
        }
    }
    None
}
