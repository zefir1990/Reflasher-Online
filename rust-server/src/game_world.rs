use crate::map_generator::generate_map;
use crate::model::{GameMap, GameObject, Position};
use std::collections::BTreeMap;

pub struct GameWorld {
    maps: BTreeMap<String, GameMap>,
    objects: BTreeMap<String, GameObject>,
}

impl Default for GameWorld {
    fn default() -> Self {
        let test_object = GameObject {
            name: "test-game-object".into(),
            position: Position {
                x: 1.0,
                y: 0.0,
                z: -0.5,
            },
        };
        Self {
            maps: BTreeMap::new(),
            objects: BTreeMap::from([(test_object.name.clone(), test_object)]),
        }
    }
}

impl GameWorld {
    pub fn map(&mut self, map_id: &str) -> &GameMap {
        self.maps
            .entry(map_id.into())
            .or_insert_with(|| generate_map(map_id))
    }

    pub fn register(&mut self, name: &str) -> Result<(), &'static str> {
        if name.is_empty() {
            return Err("User name must not be empty");
        }
        if self.objects.contains_key(name) {
            return Err("User name already exists");
        }
        self.objects.insert(
            name.into(),
            GameObject {
                name: name.into(),
                position: Position::default(),
            },
        );
        Ok(())
    }

    pub fn update_position(&mut self, name: &str, position: Position) {
        if position.x.is_finite() && position.y.is_finite() && position.z.is_finite() {
            if let Some(object) = self.objects.get_mut(name) {
                object.position = position;
            }
        }
    }

    pub fn remove(&mut self, name: &str) {
        self.objects.remove(name);
    }

    pub fn objects(&self) -> Vec<GameObject> {
        self.objects.values().cloned().collect()
    }
}
