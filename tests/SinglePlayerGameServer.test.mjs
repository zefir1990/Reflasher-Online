import { strict as assert } from "node:assert"
import { test } from "node:test"
import { GameMap } from "../build/GameMap.js"
import { GameServer } from "../build/GameServer.js"
import { GameServerDisconnectionReasonType } from "../build/GameServerDisconnectionReason.js"
import { GameServerRequestResponseType } from "../build/GameServerRequestResponse.js"
import { SinglePlayerGameServer } from "../build/SinglePlayerGameServer.js"
import { GameVector2D } from "../build/GameVector2D.js"

test("the server connects and disconnects", () => {
    const server = new SinglePlayerGameServer()
    const events = []
    const delegate = {
        gameServerConnected(sender) {
            events.push(["connected", sender])
        },
        gameServerDisconnected(sender, reason) {
            events.push(["disconnected", sender, reason])
        }
    }
    server.setDelegate(delegate)
    server.connect()
    server.disconnect()
    assert.deepEqual(events, [["connected", server], ["disconnected", server, { type: GameServerDisconnectionReasonType.Requested }]])
})

test("the server exposes its game objects", () => {
    const server = new SinglePlayerGameServer()
    assert.deepEqual(server.getGameObjects(), [])
})

test("the server registers unique nonempty user names", () => {
    const server = new SinglePlayerGameServer()
    assert.deepEqual(server.registerNewGameUser(" Hero "), { type: GameServerRequestResponseType.OK })
    assert.deepEqual(server.registerNewGameUser("Hero"), { type: GameServerRequestResponseType.Fail, message: "User name already exists" })
    assert.deepEqual(server.registerNewGameUser("  "), { type: GameServerRequestResponseType.Fail, message: "User name must not be empty" })
    assert.deepEqual(server.registerNewGameUser("Bear"), { type: GameServerRequestResponseType.OK })
})

test("the server generates and caches maps by identifier", context => {
    context.mock.method(Math, "random", () => 0.5)
    const bounds = { minimumX: -2, maximumX: 2, minimumY: -2, maximumY: 2 }
    const server = new SinglePlayerGameServer(bounds)
    const firstMap = server.getMap("first")
    assert.ok(server instanceof GameServer)
    assert.ok(firstMap instanceof GameMap)
    assert.ok(firstMap.tileAt({ position: new GameVector2D(-2, -2) }))
    assert.equal(Object.values(firstMap.tiles).filter(tile => tile?.isTeleport()).length, 1)
    assert.equal(server.getMap("first"), firstMap)
    assert.notEqual(server.getMap("second"), firstMap)
    assert.equal(server.getMap("second"), server.getMap("second"))
})

test("generated maps include walls and a walkable starting area", context => {
    context.mock.method(Math, "random", () => 0)
    const server = new SinglePlayerGameServer()
    const map = server.getMap("walls")
    assert.equal(map.tileAt({ position: new GameVector2D(2, 2) })?.isSolid, true)
    assert.equal(map.tileAt({ position: new GameVector2D(0, 0) })?.isSolid, false)
    map.setApple({ position: new GameVector2D(0, 0) })
    assert.equal(server.getMap("walls").tileAt({ position: new GameVector2D(0, 0) })?.isApple(), true)
})
