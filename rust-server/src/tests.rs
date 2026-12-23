use crate::game_world::GameWorld;
use crate::map_generator::generate_map;
use crate::model::{GameObjectType, Position, Quaternion, TileEntity};
use serde_json::json;

#[test]
fn maps_are_deterministic_and_have_a_connected_teleport() {
    let map = generate_map("Terra-Central-City");
    assert_eq!(map, generate_map("Terra-Central-City"));
    assert_eq!(map.tiles["24-0"].entity, TileEntity::Teleport);
    for x in 0..=24 {
        assert!(!map.tiles[&format!("{x}-0")].is_solid);
    }
    assert!(map.tiles["32-0"].is_solid);
}

#[test]
fn players_are_registered_updated_and_removed() {
    let mut world = GameWorld::default();
    assert!(
        world
            .objects()
            .iter()
            .any(|object| object.object_type == GameObjectType::Robot)
    );
    let flypod = world
        .objects()
        .into_iter()
        .find(|object| object.name == "Flypod")
        .unwrap();
    assert_eq!(flypod.object_type, GameObjectType::Flypod);
    assert_eq!(flypod.position.x, 1.0);
    assert_eq!(serde_json::to_value(flypod).unwrap()["type"], "Flypod");
    assert!(world.register("").is_err());
    assert!(world.register("Bear").is_ok());
    let player = world
        .objects()
        .into_iter()
        .find(|object| object.name == "Bear")
        .unwrap();
    assert_eq!(player.object_type, GameObjectType::Hero);
    assert_eq!(serde_json::to_value(player).unwrap()["type"], "Hero");
    assert!(world.register("Bear").is_err());
    let position = Position {
        x: 2.0,
        y: 0.0,
        z: -3.0,
    };
    world.apply_hero_updates("Bear", position, Quaternion::default());
    assert_eq!(
        world
            .objects()
            .iter()
            .find(|object| object.name == "Bear")
            .unwrap()
            .position,
        position
    );
    world.remove("Bear");
    assert_eq!(world.objects().len(), 3);
}

#[test]
fn maps_are_cached_by_identifier() {
    let mut world = GameWorld::default();
    let first = world.map("Terra-Central-City").clone();
    assert_eq!(&first, world.map("Terra-Central-City"));
}

#[test]
fn players_only_see_objects_in_their_current_map() {
    let mut world = GameWorld::default();
    world.register("First").unwrap();
    world.register("Second").unwrap();
    assert!(world.enter_map("First", "Battleground"));
    let first_objects = world.objects_for_player(Some("First"));
    assert_eq!(first_objects.len(), 3);
    assert!(first_objects.iter().any(|object| object.name == "First"));
    assert!(
        first_objects
            .iter()
            .any(|object| object.object_type == GameObjectType::Machine)
    );
    let return_pad = first_objects
        .iter()
        .find(|object| object.object_type == GameObjectType::ReturnPad)
        .unwrap();
    assert_eq!(return_pad.position.x, 2.0);
    assert_eq!(
        serde_json::to_value(return_pad).unwrap()["type"],
        "ReturnPad"
    );
    assert!(
        world
            .objects_for_player(Some("Second"))
            .iter()
            .any(|object| object.name == "Flypod")
    );
    assert!(world.enter_map("Second", "Battleground"));
    assert_eq!(world.objects_for_player(Some("First")).len(), 5);
    assert!(!world.enter_map("Unknown", "Battleground"));
}

#[test]
fn map_tiles_match_the_browser_protocol() {
    let map = generate_map("Terra-Central-City");
    let value = serde_json::to_value(map).unwrap();
    assert_eq!(
        value["tiles"]["24-0"],
        json!({ "isSolid": false, "entity": "Teleport" })
    );
}
