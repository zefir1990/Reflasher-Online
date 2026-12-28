use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Clone, Copy, Debug, Default, Deserialize, Serialize, PartialEq)]
pub struct Position {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

#[derive(Clone, Copy, Debug, Deserialize, Serialize, PartialEq)]
pub struct Quaternion {
    pub x: f64,
    pub y: f64,
    pub z: f64,
    pub w: f64,
}

impl Default for Quaternion {
    fn default() -> Self {
        Self {
            x: 0.0,
            y: 0.0,
            z: 0.0,
            w: 1.0,
        }
    }
}

#[derive(Clone, Copy, Debug, Deserialize, Serialize, PartialEq)]
pub enum GameplayItemType {
    Weapon,
    Gear,
    Misc,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
pub struct GameplayItem {
    pub id: String,
    pub title: String,
    #[serde(rename = "type")]
    pub item_type: GameplayItemType,
    pub effect: i32,
}

#[derive(Clone, Debug, Serialize, PartialEq)]
pub struct GameObject {
    pub name: String,
    #[serde(rename = "type")]
    pub object_type: GameObjectType,
    pub position: Position,
    pub rotation: Quaternion,
    pub health: u32,
    pub gear: Option<GameplayItem>,
    pub weapon: Option<GameplayItem>,
}

#[derive(Clone, Copy, Debug, Serialize, PartialEq)]
pub enum GameObjectType {
    Hero,
    Robot,
    Flypod,
    ReturnPad,
    Machine,
    AndroidCenter,
    HeroAndroid,
    Shop,
}

#[derive(Clone, Copy, Debug, Serialize, PartialEq)]
pub enum TileEntity {
    None,
    Teleport,
    Apple,
    Shark,
}

#[derive(Clone, Debug, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Tile {
    pub is_solid: bool,
    pub entity: TileEntity,
}

#[derive(Clone, Debug, Serialize, PartialEq)]
pub struct GameMap {
    pub tiles: BTreeMap<String, Tile>,
}
