use crate::model::{GameMap, Tile, TileEntity};
use std::collections::BTreeMap;

pub fn generate_map(map_id: &str) -> GameMap {
    let mut random = map_id.bytes().fold(2_166_136_261_u32, |value, byte| {
        (value ^ u32::from(byte)).wrapping_mul(16_777_619)
    });
    let mut tiles = BTreeMap::new();
    for y in -32_i32..=32 {
        for x in -32_i32..=32 {
            random = random.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            let chance = (random >> 16) % 100;
            let border = x.abs() == 32 || y.abs() == 32;
            let corridor = x == 0 || y == 0 || x.abs() <= 1 && y.abs() <= 1;
            let is_solid = border || !corridor && chance < 45;
            let entity = if is_solid || corridor {
                TileEntity::None
            } else if chance == 50 {
                TileEntity::Apple
            } else if chance == 51 {
                TileEntity::Shark
            } else {
                TileEntity::None
            };
            tiles.insert(format!("{x}-{y}"), Tile { is_solid, entity });
        }
    }
    tiles.insert(
        "24-0".into(),
        Tile {
            is_solid: false,
            entity: TileEntity::Teleport,
        },
    );
    GameMap { tiles }
}
