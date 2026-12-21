import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GameVector2D } from "../build/GameVector2D.js";
import { MapController } from "../build/MapController.js";
import { MapGenerator } from "../build/MapGenerator.js";
import { Utils } from "../build/Utils.js";

function createMapGenerator() {
    const controller = new MapController();
    return { controller, generator: new MapGenerator(controller.map) };
}

test("floor regions include both bounds and preserve existing tiles by default", () => {
    const { controller, generator } = createMapGenerator();
    const existingPosition = new GameVector2D(0, 0);
    controller.map.setWall({ position: existingPosition });
    const bounds = { minimumX: -1, maximumX: 1, minimumY: -1, maximumY: 1 };
    generator.generateRegion({ bounds, onlyFloor: true });
    assert.equal(Object.keys(controller.map.tiles).length, 9);
    assert.equal(controller.isSolid({ position: existingPosition }), true);
    assert.equal(controller.isKnownTile({ position: new GameVector2D(1, 1) }), true);
    generator.generateRegion({ bounds, onlyFloor: true, overwrite: true });
    assert.equal(controller.isSolid({ position: existingPosition }), false);
});

test("region generation creates walls and entities from random decisions", context => {
    const { controller, generator } = createMapGenerator();
    const booleanValues = [true, false, true, false, false];
    const integerValues = [1, 0, 1, 0];
    context.mock.method(Utils, "randomBool", () => booleanValues.shift());
    context.mock.method(Utils, "randomInt", () => integerValues.shift());
    generator.generateRegion({
        bounds: { minimumX: 0, maximumX: 2, minimumY: 0, maximumY: 0 },
        roomFrequency: 400
    });
    assert.equal(controller.isSolid({ position: new GameVector2D(0, 0) }), true);
    assert.equal(controller.isApple({ position: new GameVector2D(1, 0) }), true);
    assert.equal(controller.isShark({ position: new GameVector2D(2, 0) }), true);
});

test("rooms fill unknown tiles without replacing existing tiles", context => {
    const { controller, generator } = createMapGenerator();
    context.mock.method(Utils, "randomInt", () => 0);
    const center = new GameVector2D(0, 0);
    controller.map.setWall({ position: center });
    generator.putRoomAt({ centerCursor: center });
    assert.equal(Object.keys(controller.map.tiles).length, 25);
    assert.equal(controller.isSolid({ position: center }), true);
    assert.equal(controller.isSolid({ position: new GameVector2D(-2, -2) }), false);
    assert.equal(controller.isKnownTile({ position: new GameVector2D(2, 2) }), true);
});

test("teleport generation draws a connected path to its destination", context => {
    const { controller, generator } = createMapGenerator();
    context.mock.method(Utils, "randomInt", maximum => maximum === 4 ? 2 : 0);
    const start = new GameVector2D(0, 0);
    generator.putTeleportRandomly({ startCursor: start });
    assert.deepEqual(start, new GameVector2D(0, 0));
    for (let coordinate = 0; coordinate < 24; coordinate++) {
        assert.equal(controller.isAreaWalkable({
            position: new GameVector2D(coordinate, 0),
            halfSize: 0.1
        }), true);
    }
    assert.equal(controller.isTeleport({ position: new GameVector2D(24, 0) }), true);
    assert.equal(Object.values(controller.map.tiles).filter(tile => tile.isTeleport()).length, 1);
});
