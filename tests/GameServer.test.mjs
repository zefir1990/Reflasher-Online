import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GameServer } from "../build/GameServer.js";
import { GameMap } from "../build/GameMap.js";
import { GameServerRequestResponseType } from "../build/GameServerRequestResponse.js";

test("a server can implement getMap with a map identifier", () => {
    const map = new GameMap();
    class TestGameServer extends GameServer {
        getDelegate() {
            return this.delegate.deref();
        }
        connect() {}
        disconnect() {}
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
    const delegate = {
        gameServerConnected() {},
        gameServerDisconnected() {}
    };
    const server = new TestGameServer();
    server.setDelegate(delegate);
    assert.equal(server.getDelegate(), delegate);
    assert.equal(server.getMap("example"), map);
    assert.ok(map instanceof GameMap);
});
