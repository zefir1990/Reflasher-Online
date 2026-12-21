import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GameVector2D } from "../build/GameVector2D.js";
import { MapController } from "../build/MapController.js";
import { GameMap } from "../build/GameMap.js";

test("the controller uses the supplied map", () => {
    const map = new GameMap();
    const controller = new MapController(map);
    assert.equal(controller.map, map);
});

test("tile queries distinguish floors, walls, entities, and unknown positions", () => {
    const controller = new MapController();
    const floor = new GameVector2D(0, 0);
    const wall = new GameVector2D(1, 0);
    const apple = new GameVector2D(2, 0);
    const shark = new GameVector2D(3, 0);
    const teleport = new GameVector2D(4, 0);
    controller.map.setFloor({ position: floor });
    controller.map.setWall({ position: wall });
    controller.map.setApple({ position: apple });
    controller.map.setShark({ position: shark });
    controller.map.setTeleport({ position: teleport });
    assert.equal(controller.isKnownTile({ position: floor }), true);
    assert.equal(controller.isKnownTile({ position: new GameVector2D(5, 0) }), false);
    assert.equal(controller.isSolid({ position: floor }), false);
    assert.equal(controller.isSolid({ position: wall }), true);
    assert.equal(controller.isApple({ position: apple }), true);
    assert.equal(controller.isShark({ position: shark }), true);
    assert.equal(controller.isTeleport({ position: teleport }), true);
    assert.equal(controller.isApple({ position: floor }), false);
});

test("walkability checks the full footprint and blocks unknown tiles", () => {
    const controller = new MapController();
    const position = new GameVector2D(0.4, 0);
    controller.map.setFloor({ position: new GameVector2D(0, 0) });
    assert.equal(controller.isAreaWalkable({ position, halfSize: 0.05 }), true);
    assert.equal(controller.isAreaWalkable({ position, halfSize: 0.2 }), false);
    const adjacentPosition = new GameVector2D(1, 0);
    controller.map.setWall({ position: adjacentPosition });
    assert.equal(controller.isAreaWalkable({ position, halfSize: 0.2 }), false);
    controller.map.setShark({ position: adjacentPosition });
    assert.equal(controller.isAreaWalkable({ position, halfSize: 0.2 }), false);
    controller.map.setApple({ position: adjacentPosition });
    assert.equal(controller.isAreaWalkable({ position, halfSize: 0.2 }), true);
});

test("removing an apple or shark leaves a walkable floor", () => {
    const controller = new MapController();
    const apple = new GameVector2D(-1, 2);
    const shark = new GameVector2D(2, -1);
    controller.map.setApple({ position: apple });
    controller.map.setShark({ position: shark });
    controller.removeApple({ cursor: apple });
    controller.removeShark({ cursor: shark });
    assert.equal(controller.isApple({ position: apple }), false);
    assert.equal(controller.isShark({ position: shark }), false);
    assert.equal(controller.isAreaWalkable({ position: apple, halfSize: 0.1 }), true);
    assert.equal(controller.isAreaWalkable({ position: shark, halfSize: 0.1 }), true);
});
