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
    let listener = tokio::net::TcpListener::bind(&address).await?;
    println!("Game server listening on ws://{}", listener.local_addr()?);
    let server = server::Server::default();
    tokio::spawn(server.clone().run_simulation());
    axum::serve(listener, server.router()).await
}
