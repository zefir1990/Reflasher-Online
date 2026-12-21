import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GameServer } from "../build/GameServer.js";
import { GameMap } from "../build/GameMap.js";
import { GameServerRequestResponseType } from "../build/GameServerRequestResponse.js";

test("a server can implement getMap with a map identifier", () => {
    const map = new GameMap();
    class TestGameServer extends GameServer {
        getMap(mapId) {
            assert.equal(mapId, "example");
            return map;
        }
        getGameObjects() {
            return [];
        }
        registerNewGameUser() {
            return { type: GameServerRequestResponseType.OK };
        }
    }
    assert.equal(new TestGameServer().getMap("example"), map);
    assert.ok(map instanceof GameMap);
});
