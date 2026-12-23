use crate::server::Server;
use futures_util::{SinkExt, StreamExt};
use serde_json::{Value, json};
use std::time::Duration;
use tokio::net::TcpStream;
use tokio_tungstenite::{MaybeTlsStream, WebSocketStream, connect_async, tungstenite::Message};

type Client = WebSocketStream<MaybeTlsStream<TcpStream>>;

#[tokio::test]
async fn entering_battleground_separates_players_by_map() {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let server = tokio::spawn(async move {
        axum::serve(listener, Server::default().router())
            .await
            .unwrap();
    });
    let url = format!("ws://{address}/");
    let (mut first, _) = connect_async(&url).await.unwrap();
    let (mut second, _) = connect_async(&url).await.unwrap();
    for (client, name) in [(&mut first, "First"), (&mut second, "Second")] {
        send(
            client,
            json!({
                "type": "request", "id": 1, "method": "registerNewGameUser",
                "parameters": { "name": name }
            }),
        )
        .await;
        receive_matching(client, |value| {
            value["type"] == "response" && value["id"] == 1
        })
        .await;
    }
    send(
        &mut first,
        json!({
            "type": "request", "id": 2, "method": "enterMap",
            "parameters": { "mapId": "Battleground" }
        }),
    )
    .await;
    let response = receive_matching(&mut first, |value| {
        value["type"] == "response" && value["id"] == 2
    })
    .await;
    assert_eq!(response["result"]["type"], "OK");
    let snapshot = receive_matching(&mut first, |value| {
        value["type"] == "gameObjects"
            && value["objects"]
                .as_array()
                .is_some_and(|objects| objects.len() == 3)
    })
    .await;
    assert!(
        snapshot["objects"]
            .as_array()
            .unwrap()
            .iter()
            .any(|object| object["type"] == "ReturnPad")
    );
    send(
        &mut second,
        json!({
            "type": "request", "id": 3, "method": "enterMap",
            "parameters": { "mapId": "Battleground" }
        }),
    )
    .await;
    receive_matching(&mut second, |value| {
        value["type"] == "response" && value["id"] == 3
    })
    .await;
    receive_matching(&mut first, |value| {
        value["type"] == "gameObjects"
            && value["objects"]
                .as_array()
                .is_some_and(|objects| objects.len() == 4)
    })
    .await;
    first.close(None).await.unwrap();
    second.close(None).await.unwrap();
    server.abort();
}

async fn send(client: &mut Client, message: Value) {
    client
        .send(Message::Text(message.to_string().into()))
        .await
        .unwrap();
}

async fn receive_matching(client: &mut Client, matches: impl Fn(&Value) -> bool) -> Value {
    tokio::time::timeout(Duration::from_secs(5), async {
        loop {
            let message = client.next().await.unwrap().unwrap();
            if let Message::Text(text) = message {
                let value: Value = serde_json::from_str(&text).unwrap();
                if matches(&value) {
                    return value;
                }
            }
        }
    })
    .await
    .unwrap()
}

#[tokio::test]
async fn connected_clients_exchange_transforms_and_receive_removals() {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let server = tokio::spawn(async move {
        axum::serve(listener, Server::default().router())
            .await
            .unwrap();
    });
    let url = format!("ws://{address}/");
    let (mut first, _) = connect_async(&url).await.unwrap();
    let (mut second, _) = connect_async(&url).await.unwrap();
    send(
        &mut first,
        json!({
            "type": "request", "id": 1, "method": "registerNewGameUser",
            "parameters": { "name": "First" }
        }),
    )
    .await;
    let response = receive_matching(&mut first, |value| value["type"] == "response").await;
    assert_eq!(response["result"]["type"], "OK");
    send(
        &mut second,
        json!({
            "type": "request", "id": 2, "method": "registerNewGameUser",
            "parameters": { "name": "Second" }
        }),
    )
    .await;
    receive_matching(&mut second, |value| value["type"] == "response").await;
    send(
        &mut first,
        json!({
            "type": "applyHeroUpdates", "position": { "x": 3, "y": 0, "z": -1 }, "rotation": { "x": 0, "y": 1, "z": 0, "w": 0 }
        }),
    )
    .await;
    receive_matching(&mut second, |value| {
        value["type"] == "gameObjects"
            && value["objects"].as_array().is_some_and(|objects| {
                objects.iter().any(|object| {
                    object["name"] == "First"
                        && object["position"]["x"] == 3.0
                        && object["rotation"]["y"] == 1.0
                })
            })
    })
    .await;
    send(
        &mut second,
        json!({
            "type": "applyHeroUpdates", "position": { "x": -4, "y": 0, "z": 5 },
            "rotation": { "x": 0, "y": 0, "z": 0, "w": 1 }
        }),
    )
    .await;
    receive_matching(&mut first, |value| {
        value["type"] == "gameObjects"
            && value["objects"].as_array().is_some_and(|objects| {
                objects.iter().any(|object| {
                    object["name"] == "Second"
                        && object["position"]["x"] == -4.0
                        && object["rotation"]["w"] == 1.0
                })
            })
    })
    .await;
    first.close(None).await.unwrap();
    receive_matching(&mut second, |value| {
        value["type"] == "gameObjects"
            && value["objects"]
                .as_array()
                .is_some_and(|objects| !objects.iter().any(|object| object["name"] == "First"))
    })
    .await;
    second.close(None).await.unwrap();
    server.abort();
}
