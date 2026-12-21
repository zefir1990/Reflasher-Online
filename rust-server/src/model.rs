use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Clone, Copy, Debug, Default, Deserialize, Serialize, PartialEq)]
pub struct Position {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

#[derive(Clone, Debug, Serialize, PartialEq)]
pub struct GameObject {
    pub name: String,
    pub position: Position,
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
