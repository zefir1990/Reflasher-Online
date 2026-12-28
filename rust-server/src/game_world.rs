use crate::map_generator::generate_map;
use crate::model::{GameMap, GameObject, GameObjectType, GameplayItem, GameplayItemType, Position, Quaternion};
use std::collections::BTreeMap;

pub struct GameWorld {
    maps: BTreeMap<String, GameMap>,
    objects: BTreeMap<String, GameObject>,
    player_maps: BTreeMap<String, String>,
    robot_attack_cooldowns: BTreeMap<String, f64>,
    robot_angle: f64,
    robot_direction: f64,
}

impl Default for GameWorld {
    fn default() -> Self {
        let test_object = GameObject {
            name: "test-game-object".into(),
            object_type: GameObjectType::Robot,
            position: Position::default(),
            rotation: Quaternion::default(),
            health: 100,
            gear: None,
            weapon: None,
        };
        let flypod = GameObject {
            name: "Flypod".into(),
            object_type: GameObjectType::Flypod,
            position: Position {
                x: 1.0,
                y: 0.0,
                z: 0.0,
            },
            rotation: Quaternion::default(),
            health: 100,
            gear: None,
            weapon: None,
        };
        let return_pad = GameObject {
            name: "ReturnPad".into(),
            object_type: GameObjectType::ReturnPad,
            position: Position {
                x: 2.0,
                y: 0.0,
                z: 0.0,
            },
            rotation: Quaternion::default(),
            health: 100,
            gear: None,
            weapon: None,
        };
        let android_center = GameObject {
            name: "Android Center".into(),
            object_type: GameObjectType::AndroidCenter,
            position: Position {
                x: 2.0,
                y: 0.0,
                z: 0.0,
            },
            rotation: Quaternion::default(),
            health: 100,
            gear: None,
            weapon: None,
        };
        let shop = GameObject {
            name: "Shop".into(),
            object_type: GameObjectType::Shop,
            position: Position {
                x: -2.0,
                y: 0.0,
                z: 0.0,
            },
            rotation: Quaternion::default(),
            health: 100,
            gear: None,
            weapon: None,
        };
        Self {
            maps: BTreeMap::new(),
            player_maps: BTreeMap::new(),
            robot_attack_cooldowns: BTreeMap::new(),
            objects: BTreeMap::from([
                (test_object.name.clone(), test_object),
                (flypod.name.clone(), flypod),
                (return_pad.name.clone(), return_pad),
                (android_center.name.clone(), android_center),
                (shop.name.clone(), shop),
            ]),
            robot_angle: 0.0,
            robot_direction: 1.0,
        }
    }
}

impl GameWorld {
    pub fn step_test_robot(&mut self, elapsed_seconds: f64) {
        let map = self
            .maps
            .entry("Terra-Central-City".into())
            .or_insert_with(|| generate_map("Terra-Central-City"));
        let Some(robot) = self.objects.get_mut("test-game-object") else {
            return;
        };
        let mut remaining_angle = 1.6 * elapsed_seconds.clamp(0.0, 0.1);
        while remaining_angle > 0.0 {
            let angle_step = remaining_angle.min(0.05);
            let next_angle = self.robot_angle + angle_step * self.robot_direction;
            let next_x = 0.5 * next_angle.sin();
            let next_z = 0.5 * (1.0 - next_angle.cos());
            if Self::robot_can_occupy(map, next_x, next_z) {
                robot.position.x = next_x;
                robot.position.z = next_z;
                self.robot_angle = next_angle;
                remaining_angle -= angle_step;
            } else {
                self.robot_direction *= -1.0;
                return;
            }
        }
    }

    fn machine_name_for_hero(hero_name: &str) -> String {
        format!("Machine:{hero_name}")
    }

    pub fn step_machine(&mut self, elapsed_seconds: f64) {
        let clamped_elapsed_seconds = elapsed_seconds.clamp(0.0, 0.1);
        let targets: Vec<(String, Position)> = self
            .player_maps
            .iter()
            .filter(|(_, map_id)| map_id.as_str() == "Battleground")
            .filter_map(|(player_name, _)| {
                self.objects
                    .get(player_name)
                    .map(|player| (Self::machine_name_for_hero(player_name), player.position))
            })
            .collect();
        for (machine_name, target_position) in targets {
            let Some(machine) = self.objects.get_mut(&machine_name) else {
                continue;
            };
            let delta_x = target_position.x - machine.position.x;
            let delta_z = target_position.z - machine.position.z;
            let distance = delta_x.hypot(delta_z);
            let step_distance = distance.min(0.5 * clamped_elapsed_seconds);
            if distance > 0.0 && step_distance > 0.0 {
                machine.position.x += (delta_x / distance) * step_distance;
                machine.position.z += (delta_z / distance) * step_distance;
            }
        }
        self.step_robot_attacks(clamped_elapsed_seconds);
    }

    fn step_robot_attacks(&mut self, elapsed_seconds: f64) {
        const ATTACK_RANGE: f64 = 2.0;
        const ATTACK_COOLDOWN_SECONDS: f64 = 2.0;
        let attackers: Vec<(String, Position, &'static str)> = self
            .objects
            .values()
            .filter(|object| {
                matches!(
                    object.object_type,
                    GameObjectType::Robot | GameObjectType::Machine
                )
            })
            .map(|object| {
                let map_id = if object.object_type == GameObjectType::Machine {
                    "Battleground"
                } else {
                    "Terra-Central-City"
                };
                (object.name.clone(), object.position, map_id)
            })
            .collect();
        for (attacker_name, attacker_position, attacker_map) in attackers {
            let cooldown = self
                .robot_attack_cooldowns
                .entry(attacker_name)
                .or_insert(0.0);
            *cooldown = (*cooldown - elapsed_seconds).max(0.0);
            if *cooldown > 0.0 {
                continue;
            }
            let target_hero = self
                .player_maps
                .iter()
                .filter(|(_, map_id)| map_id.as_str() == attacker_map)
                .find_map(|(player_name, _)| {
                    let player = self.objects.get(player_name)?;
                    let delta_x = player.position.x - attacker_position.x;
                    let delta_y = player.position.y - attacker_position.y;
                    let delta_z = player.position.z - attacker_position.z;
                    let distance_squared =
                        delta_x * delta_x + delta_y * delta_y + delta_z * delta_z;
                    (distance_squared <= ATTACK_RANGE * ATTACK_RANGE).then(|| player_name.clone())
                });
            if let Some(hero_name) = target_hero
                && let Some(hero) = self.objects.get_mut(&hero_name)
            {
                hero.health = hero.health.saturating_sub(1);
                *cooldown = ATTACK_COOLDOWN_SECONDS;
                if hero.health < 1 {
                    let android_center_position = self
                        .objects
                        .get("Android Center")
                        .map(|object| object.position)
                        .unwrap_or(Position {
                            x: 2.0,
                            y: 0.0,
                            z: 0.0,
                        });
                    let is_hero_android = self
                        .objects
                        .get(&hero_name)
                        .is_some_and(|object| object.object_type == GameObjectType::HeroAndroid);
                    if is_hero_android {
                        if let Some(android) = self.objects.get_mut(&hero_name) {
                            android.health = 100;
                            android.position = android_center_position;
                        }
                        self.player_maps
                            .insert(hero_name, "Terra-Central-City".into());
                    } else {
                        let android_name = format!("HeroAndroid:{hero_name}");
                        if !self.objects.contains_key(&android_name) {
                            self.objects.insert(
                                android_name.clone(),
                                GameObject {
                                    name: android_name.clone(),
                                    object_type: GameObjectType::HeroAndroid,
                                    position: android_center_position,
                                    rotation: Quaternion::default(),
                                    health: 100,
                                    gear: None,
                                    weapon: None,
                                },
                            );
                            self.player_maps
                                .insert(android_name, "Terra-Central-City".into());
                        }
                    }
                }
            }
        }
    }

    fn robot_can_occupy(map: &GameMap, position_x: f64, position_z: f64) -> bool {
        let half_size = 0.2;
        let minimum_x = (position_x - half_size + 0.5).floor() as i32;
        let maximum_x = (position_x + half_size + 0.5).floor() as i32;
        let minimum_z = (position_z - half_size + 0.5).floor() as i32;
        let maximum_z = (position_z + half_size + 0.5).floor() as i32;
        for z in minimum_z..=maximum_z {
            for x in minimum_x..=maximum_x {
                if !map.tiles.get(&format!("{x}-{z}")).is_some_and(|tile| {
                    !tile.is_solid && tile.entity != crate::model::TileEntity::Shark
                }) {
                    return false;
                }
            }
        }
        true
    }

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
                health: 100,
                gear: None,
                weapon: None,
            },
        );
        self.player_maps
            .insert(name.into(), "Terra-Central-City".into());
        Ok(())
    }

    fn active_player_name(&self, name: &str) -> String {
        let android_name = format!("HeroAndroid:{name}");
        if self.objects.contains_key(&android_name) {
            android_name
        } else {
            name.to_string()
        }
    }

    pub fn purchase_item(&mut self, name: &str, item: GameplayItem) {
        let active_name = self.active_player_name(name);
        if let Some(player) = self.objects.get_mut(&active_name) {
            match item.item_type {
                GameplayItemType::Weapon => player.weapon = Some(item),
                GameplayItemType::Gear => player.gear = Some(item),
                GameplayItemType::Misc => {}
            }
        }
    }

    pub fn enter_map(&mut self, name: &str, map_id: &str) -> bool {
        let active_name = self.active_player_name(name);
        let Some(map) = self.player_maps.get_mut(&active_name) else {
            return false;
        };
        *map = map_id.into();
        if let Some(player) = self.objects.get_mut(&active_name) {
            player.position = Position::default();
            player.rotation = Quaternion::default();
        }
        let machine_name = Self::machine_name_for_hero(&active_name);
        if map_id == "Battleground" {
            self.objects.entry(machine_name.clone()).or_insert_with(|| GameObject {
                name: machine_name,
                object_type: GameObjectType::Machine,
                position: Position {
                    x: 0.0,
                    y: 0.0,
                    z: 2.0,
                },
                rotation: Quaternion::default(),
                health: 100,
                gear: None,
                weapon: None,
            });
        } else {
            self.objects.remove(&machine_name);
        }
        true
    }

    pub fn apply_hero_updates(&mut self, name: &str, position: Position, rotation: Quaternion) {
        let active_name = self.active_player_name(name);
        if position.x.is_finite()
            && position.y.is_finite()
            && position.z.is_finite()
            && rotation.x.is_finite()
            && rotation.y.is_finite()
            && rotation.z.is_finite()
            && rotation.w.is_finite()
            && let Some(object) = self.objects.get_mut(&active_name)
        {
            object.position = position;
            object.rotation = rotation;
        }
    }

    pub fn attack_nearby_robots(&mut self, attacker_name: &str) {
        const ATTACK_RANGE: f64 = 2.0;
        let active_name = self.active_player_name(attacker_name);
        let Some(attacker) = self.objects.get(&active_name) else {
            return;
        };
        let attacker_position = attacker.position;
        let attacker_map = self
            .player_maps
            .get(&active_name)
            .map(String::as_str)
            .unwrap_or("Terra-Central-City");
        for object in self.objects.values_mut() {
            let is_target_type = matches!(
                object.object_type,
                GameObjectType::Robot | GameObjectType::Machine
            );
            if !is_target_type {
                continue;
            }
            let same_map = if object.object_type == GameObjectType::Machine {
                attacker_map == "Battleground"
            } else {
                attacker_map == "Terra-Central-City"
            };
            if !same_map {
                continue;
            }
            let delta_x = object.position.x - attacker_position.x;
            let delta_y = object.position.y - attacker_position.y;
            let delta_z = object.position.z - attacker_position.z;
            let distance_squared = delta_x * delta_x + delta_y * delta_y + delta_z * delta_z;
            if distance_squared <= ATTACK_RANGE * ATTACK_RANGE {
                object.health = object.health.saturating_sub(10);
            }
        }
        let dead_robot_names: Vec<String> = self
            .objects
            .values()
            .filter(|object| {
                matches!(
                    object.object_type,
                    GameObjectType::Robot | GameObjectType::Machine
                ) && object.health < 1
            })
            .map(|object| object.name.clone())
            .collect();
        for name in dead_robot_names {
            self.objects.remove(&name);
            self.robot_attack_cooldowns.remove(&name);
        }
    }

    pub fn remove(&mut self, name: &str) {
        self.objects.remove(name);
        self.objects.remove(&Self::machine_name_for_hero(name));
        self.player_maps.remove(name);
    }

    pub fn objects_for_player(&self, name: Option<&str>) -> Vec<GameObject> {
        let map_id = name
            .and_then(|name| self.player_maps.get(name))
            .map(String::as_str)
            .unwrap_or("Terra-Central-City");
        let own_android_name = name.map(|player_name| format!("HeroAndroid:{player_name}"));
        self.objects
            .values()
            .filter(|object| {
                if own_android_name.as_deref() == Some(object.name.as_str()) {
                    return true;
                }
                match self.player_maps.get(&object.name) {
                    Some(player_map) => player_map == map_id,
                    None if object.object_type == GameObjectType::ReturnPad
                        || object.object_type == GameObjectType::Machine =>
                    {
                        map_id == "Battleground"
                    }
                    None => map_id == "Terra-Central-City",
                }
            })
            .cloned()
            .collect()
    }

    #[cfg(test)]
    pub fn objects(&self) -> Vec<GameObject> {
        self.objects.values().cloned().collect()
    }
}

#[cfg(test)]
mod tests {
    use super::GameWorld;
    use crate::model::{GameMap, Tile, TileEntity};
    use std::collections::BTreeMap;

    #[test]
    fn robot_follows_a_half_cell_circle_from_the_origin() {
        let mut world = GameWorld::default();
        let mut tiles = BTreeMap::new();
        for x in -1..=1 {
            for z in -1..=1 {
                tiles.insert(
                    format!("{x}-{z}"),
                    Tile {
                        is_solid: false,
                        entity: TileEntity::None,
                    },
                );
            }
        }
        world
            .maps
            .insert("Terra-Central-City".into(), GameMap { tiles });
        let mut minimum = 0.0_f64;
        let mut maximum = 0.0_f64;
        for _ in 0..39 {
            world.step_test_robot(0.1);
            let position = world.objects["test-game-object"].position;
            assert!((position.x.hypot(position.z - 0.5) - 0.5).abs() < 0.000001);
            minimum = minimum.min(position.x);
            maximum = maximum.max(position.x);
        }
        let position = world.objects["test-game-object"].position;
        assert!(maximum > 0.49 && minimum < -0.49);
        assert!(position.x.hypot(position.z) < 0.05);
    }

    #[test]
    fn robot_reverses_before_walls_and_unknown_tiles() {
        let mut world = GameWorld::default();
        let tiles = BTreeMap::from([
            (
                "0-0".into(),
                Tile {
                    is_solid: false,
                    entity: TileEntity::None,
                },
            ),
            (
                "1-0".into(),
                Tile {
                    is_solid: true,
                    entity: TileEntity::None,
                },
            ),
        ]);
        world
            .maps
            .insert("Terra-Central-City".into(), GameMap { tiles });
        for _ in 0..100 {
            world.step_test_robot(0.1);
            let position = world.objects["test-game-object"].position;
            assert!(position.x < 0.3 && position.z < 0.3);
        }
    }
}
