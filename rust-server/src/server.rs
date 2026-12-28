use crate::game_world::GameWorld;
use crate::model::{GameObject, GameplayItem, Position, Quaternion};
use axum::extract::State;
use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::http::{HeaderMap, StatusCode};
use axum::response::Response;
use axum::{Json, Router, routing::{get, post}};
use futures_util::{SinkExt, StreamExt};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::sync::{Arc, Mutex};
use tokio::sync::{Notify, broadcast};

#[derive(Clone)]
pub struct Server {
    world: Arc<Mutex<GameWorld>>,
    changes: broadcast::Sender<()>,
    shutdown: Arc<Notify>,
    master_api_key: Option<String>,
}

#[derive(Serialize)]
#[serde(tag = "type", rename_all = "camelCase")]
enum ServerMessage {
    GameObjects { objects: Vec<GameObject> },
    Response { id: u64, result: Value },
}

#[derive(Deserialize)]
#[serde(tag = "type")]
enum ClientMessage {
    #[serde(rename = "request")]
    Request {
        id: u64,
        #[serde(flatten)]
        method: RequestMethod,
    },
    #[serde(rename = "applyHeroUpdates")]
    ApplyHeroUpdates {
        position: Position,
        rotation: Quaternion,
    },
    #[serde(rename = "attack")]
    Attack,
    #[serde(rename = "purchase")]
    Purchase {
        item: GameplayItem,
    },
}

#[derive(Deserialize)]
#[serde(tag = "method", content = "parameters", rename_all = "camelCase")]
enum RequestMethod {
    GetMap {
        #[serde(rename = "mapId")]
        map_id: String,
    },
    EnterMap {
        #[serde(rename = "mapId")]
        map_id: String,
    },
    RegisterNewGameUser {
        name: String,
    },
}

impl Default for Server {
    fn default() -> Self {
        let (changes, _) = broadcast::channel(128);
        Self {
            world: Arc::new(Mutex::new(GameWorld::default())),
            changes,
            shutdown: Arc::new(Notify::new()),
            master_api_key: None,
        }
    }
}

impl Server {
    pub fn with_master_api_key(mut self, key: Option<String>) -> Self {
        self.master_api_key = key.filter(|value| !value.is_empty());
        self
    }

    pub async fn shutdown_signal(self) {
        self.shutdown.notified().await;
    }
    pub async fn run_simulation(self) {
        let mut interval = tokio::time::interval(std::time::Duration::from_millis(50));
        interval.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
        loop {
            interval.tick().await;
            let mut world = self.world.lock().expect("Game world lock poisoned");
            world.step_test_robot(0.05);
            world.step_machine(0.05);
            drop(world);
            let _ = self.changes.send(());
        }
    }

    pub fn router(self) -> Router {
        Router::new()
            .route("/", get(upgrade))
            .route("/health", get(health))
            .route("/stop", post(stop_server))
            .with_state(self)
    }

    fn snapshot(&self, player: Option<&str>) -> Value {
        let objects = self
            .world
            .lock()
            .expect("Game world lock poisoned")
            .objects_for_player(player);
        json!(ServerMessage::GameObjects { objects })
    }

    fn handle_message(&self, message: ClientMessage, player: &mut Option<String>) -> Option<Value> {
        match message {
            ClientMessage::Request { id, method } => {
                let mut world = self.world.lock().expect("Game world lock poisoned");
                let result = match method {
                    RequestMethod::GetMap { map_id } => json!(world.map(&map_id)),
                    RequestMethod::EnterMap { map_id } => {
                        if player
                            .as_deref()
                            .is_some_and(|name| world.enter_map(name, &map_id))
                        {
                            let _ = self.changes.send(());
                            json!({ "type": "OK" })
                        } else {
                            json!({ "type": "Fail" })
                        }
                    }
                    RequestMethod::RegisterNewGameUser { name } => {
                        if player.is_some() {
                            json!({ "type": "Fail", "message": "Player already registered" })
                        } else {
                            match world.register(&name) {
                                Ok(()) => {
                                    *player = Some(name);
                                    let _ = self.changes.send(());
                                    json!({ "type": "OK" })
                                }
                                Err(message) => json!({ "type": "Fail", "message": message }),
                            }
                        }
                    }
                };
                Some(json!(ServerMessage::Response { id, result }))
            }
            ClientMessage::ApplyHeroUpdates { position, rotation } => {
                if let Some(name) = player {
                    self.world
                        .lock()
                        .expect("Game world lock poisoned")
                        .apply_hero_updates(name, position, rotation);
                    let _ = self.changes.send(());
                }
                None
            }
            ClientMessage::Attack => {
                if let Some(name) = player {
                    self.world
                        .lock()
                        .expect("Game world lock poisoned")
                        .attack_nearby_robots(name);
                    let _ = self.changes.send(());
                }
                None
            }
            ClientMessage::Purchase { item } => {
                if let Some(name) = player {
                    self.world
                        .lock()
                        .expect("Game world lock poisoned")
                        .purchase_item(name, item);
                    let _ = self.changes.send(());
                }
                None
            }
        }
    }

    fn remove_player(&self, player: Option<String>) {
        if let Some(name) = player {
            self.world
                .lock()
                .expect("Game world lock poisoned")
                .remove(&name);
            let _ = self.changes.send(());
        }
    }
}

async fn health() -> (StatusCode, Json<Value>) {
    (StatusCode::OK, Json(json!({ "status": "ok" })))
}

async fn stop_server(
    State(server): State<Server>,
    headers: HeaderMap,
) -> (StatusCode, Json<Value>) {
    let Some(expected) = server.master_api_key.as_deref() else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Unauthorized" })),
        );
    };
    let provided = headers
        .get("x-api-key")
        .and_then(|value| value.to_str().ok())
        .or_else(|| {
            headers
                .get("authorization")
                .and_then(|value| value.to_str().ok())
                .and_then(|value| value.strip_prefix("Bearer "))
        });
    if provided != Some(expected) {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Unauthorized" })),
        );
    }
    server.shutdown.notify_waiters();
    (StatusCode::OK, Json(json!({ "status": "stopping" })))
}

async fn upgrade(State(server): State<Server>, websocket: WebSocketUpgrade) -> Response {
    websocket.on_upgrade(move |socket| handle_connection(server, socket))
}

async fn handle_connection(server: Server, socket: WebSocket) {
    let (mut sender, mut receiver) = socket.split();
    let mut changes = server.changes.subscribe();
    let mut player = None;
    loop {
        let outgoing = tokio::select! {
            incoming = receiver.next() => {
                match incoming {
                    Some(Ok(Message::Text(text))) => {
                        serde_json::from_str::<ClientMessage>(&text).ok()
                            .and_then(|message| server.handle_message(message, &mut player))
                    }
                    Some(Ok(Message::Close(_))) | Some(Err(_)) | None => break,
                    _ => None,
                }
            }
            change = changes.recv() => {
                match change {
                    Ok(()) | Err(broadcast::error::RecvError::Lagged(_)) => Some(server.snapshot(player.as_deref())),
                    Err(broadcast::error::RecvError::Closed) => break,
                }
            }
        };
        if let Some(message) = outgoing
            && sender
                .send(Message::Text(message.to_string().into()))
                .await
                .is_err()
        {
            break;
        }
    }
    server.remove_player(player);
}

#[cfg(test)]
mod tests {
    use super::{ClientMessage, Server};
    use serde_json::json;

    #[test]
    fn browser_requests_register_and_update_the_connected_player() {
        let server = Server::default();
        let mut player = None;
        let registration = serde_json::from_value::<ClientMessage>(json!({
            "type": "request", "id": 1, "method": "registerNewGameUser",
            "parameters": { "name": "Bear" }
        }))
        .unwrap();
        assert_eq!(
            server.handle_message(registration, &mut player).unwrap(),
            json!({
                "type": "response", "id": 1, "result": { "type": "OK" }
            })
        );
        let position = serde_json::from_value::<ClientMessage>(json!({
            "type": "applyHeroUpdates", "position": { "x": 3, "y": 0, "z": -2 }, "rotation": { "x": 0, "y": 1, "z": 0, "w": 0 }
        }))
        .unwrap();
        assert!(server.handle_message(position, &mut player).is_none());
        let snapshot = server.snapshot(player.as_deref());
        assert!(
            snapshot["objects"]
                .as_array()
                .unwrap()
                .iter()
                .any(|object| object["name"] == "Bear" && object["position"]["x"] == 3.0)
        );
        server.remove_player(player);
        assert_eq!(
            server.snapshot(None)["objects"].as_array().unwrap().len(),
            4
        );
    }

    #[test]
    fn browser_can_request_a_map() {
        let server = Server::default();
        let request = serde_json::from_value::<ClientMessage>(json!({
            "type": "request", "id": 2, "method": "getMap",
            "parameters": { "mapId": "Terra-Central-City" }
        }))
        .unwrap();
        let response = server.handle_message(request, &mut None).unwrap();
        assert_eq!(response["result"]["tiles"]["24-0"]["entity"], "Teleport");
    }
}
