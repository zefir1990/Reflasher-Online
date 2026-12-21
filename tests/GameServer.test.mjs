import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GameServer } from "../build/GameServer.js";
import { GameMap } from "../build/GameMap.js";

test("a server can implement getMap with a map identifier", () => {
    const map = new GameMap();
    class TestGameServer extends GameServer {
        run() {}
        getMap(mapId) {
            assert.equal(mapId, "example");
            return map;
        }
    }
    assert.equal(new TestGameServer().getMap("example"), map);
    assert.ok(map instanceof GameMap);
});
