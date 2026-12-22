use crate::map_generator::generate_map;
use crate::model::{GameMap, GameObject, GameObjectType, Position, Quaternion};
use std::collections::BTreeMap;

pub struct GameWorld {
    maps: BTreeMap<String, GameMap>,
    objects: BTreeMap<String, GameObject>,
}

impl Default for GameWorld {
    fn default() -> Self {
        let test_object = GameObject {
            name: "test-game-object".into(),
            object_type: GameObjectType::Robot,
            position: Position {
                x: 1.0,
                y: 0.0,
                z: -0.5,
            },
            rotation: Quaternion::default(),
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
                object_type: GameObjectType::Hero,
                position: Position::default(),
                rotation: Quaternion::default(),
            },
        );
        Ok(())
    }

    pub fn apply_hero_updates(&mut self, name: &str, position: Position, rotation: Quaternion) {
        if position.x.is_finite()
            && position.y.is_finite()
            && position.z.is_finite()
            && rotation.x.is_finite()
            && rotation.y.is_finite()
            && rotation.z.is_finite()
            && rotation.w.is_finite()
        {
            if let Some(object) = self.objects.get_mut(name) {
                object.position = position;
                object.rotation = rotation;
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
