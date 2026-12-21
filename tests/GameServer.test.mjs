import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GameServer } from "../build/GameServer.js";
import { GameMap } from "../build/GameMap.js";

test("GameServer cannot be instantiated directly", () => {
    assert.throws(() => new GameServer(), TypeError);
});

test("getMap requires an implementation", () => {
    class TestGameServer extends GameServer {}
    assert.throws(() => new TestGameServer().getMap("example"), /GameServer\.getMap must be implemented/);
});

test("a server can implement getMap with a map identifier", () => {
    const map = new GameMap();
    class TestGameServer extends GameServer {
        getMap(mapId) {
            assert.equal(mapId, "example");
            return map;
        }
    }
    assert.equal(new TestGameServer().getMap("example"), map);
    assert.ok(map instanceof GameMap);
});
