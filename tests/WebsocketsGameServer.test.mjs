import { GameObjectType } from "../build/GameObjectType.js"
import { GameObjectsSceneSynchronizer } from "../build/GameObjectsSceneSynchronizer.js"
import { strict as assert } from "node:assert"
import { test } from "node:test"
import { EnglishTranslation } from "../build/EnglishTranslation.js"
import { GameMap } from "../build/GameMap.js"
import { GameMapTileEntity } from "../build/GameMapTileEntity.js"
import { GameServerDisconnectionReasonType } from "../build/GameServerDisconnectionReason.js"
import { GameServerRequestResponseType } from "../build/GameServerRequestResponse.js"
import { HeroUpdate } from "../build/HeroUpdate.js"
import { GameQuaternion } from "../build/GameQuaternion.js"
import { GameVector3D } from "../build/GameVector3D.js"
import { WebsocketsGameServer } from "../build/WebsocketsGameServer.js"

class TestSocket extends EventTarget {
    readyState = 0
    messages = []
    open() {
        this.readyState = 1
        this.dispatchEvent(new Event("open"))
    }
    send(message) {
        this.messages.push(JSON.parse(message))
    }
    receive(message) {
        this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify(message) }))
    }
    close() {
        this.readyState = 3
        this.dispatchEvent(new Event("close"))
    }
}

function createServer() {
    const socket = new TestSocket()
    const server = new WebsocketsGameServer(new EnglishTranslation(), "ws://localhost:8081", () => socket)
    server.connect()
    socket.open()
    return { server, socket }
}

test("the WebSocket server correlates requests and restores maps", async () => {
    const { server, socket } = createServer()
    const registration = server.registerNewGameUser("Bear")
    const mapRequest = server.getMap("Terra-Central-City")
    assert.deepEqual(socket.messages.map(message => message.method), ["registerNewGameUser", "getMap"])
    assert.deepEqual(socket.messages[0].parameters, { name: "Bear" })
    socket.receive({
        type: "response",
        id: socket.messages[1].id,
        result: { tiles: { "0-0": { isSolid: false, entity: GameMapTileEntity.Apple } } }
    })
    socket.receive({ type: "response", id: socket.messages[0].id, result: { type: "OK" } })
    const map = await mapRequest
    assert.ok(map instanceof GameMap)
    assert.ok(map.tileAt({ position: { x: 0, y: 0 } }).isApple())
    assert.equal(await server.getMap("Terra-Central-City"), map)
    assert.deepEqual(await registration, { type: GameServerRequestResponseType.OK })
    assert.equal(socket.messages.length, 2)
    server.disconnect()
})

test("the WebSocket server sends positions and receives game objects", () => {
    const { server, socket } = createServer()
    server.applyHeroUpdates(new HeroUpdate(new GameVector3D(1, 2, 3), new GameQuaternion(0, 1, 0, 0)))
    assert.deepEqual(socket.messages[0], { type: "applyHeroUpdates", position: { x: 1, y: 2, z: 3 }, rotation: { x: 0, y: 1, z: 0, w: 0 } })
    socket.receive({ type: "gameObjects", objects: [{ name: "Bear", type: "Hero", position: { x: 1, y: 2, z: 3 }, rotation: { x: 0, y: 1, z: 0, w: 0 } }] })
    assert.deepEqual(server.getGameObjects()[0].position, new GameVector3D(1, 2, 3))
    socket.receive({ type: "gameObjects", objects: [{ name: "Invalid", position: {} }] })
    assert.equal(server.getGameObjects()[0].name, "Bear")
    server.disconnect()
})

test("the WebSocket server receives Flypods", () => {
    const { server, socket } = createServer()
    socket.receive({ type: "gameObjects", objects: [{ name: "Flypod", type: "Flypod", position: { x: 1, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } }] })
    assert.equal(server.getGameObjects()[0].type, GameObjectType.Flypod)
    assert.deepEqual(server.getGameObjects()[0].position, new GameVector3D(1, 0, 0))
    server.disconnect()
})

test("the WebSocket server requests a map transition", async () => {
    const { server, socket } = createServer()
    const transition = server.enterMap("Battleground")
    assert.deepEqual(socket.messages[0], {
        type: "request", id: 0, method: "enterMap", parameters: { mapId: "Battleground" }
    })
    socket.receive({ type: "response", id: 0, result: { type: "OK" } })
    await transition
    server.disconnect()
})

test("disconnect rejects pending requests and notifies the delegate once", async () => {
    const { server } = createServer()
    const reasons = []
    const delegate = {
        gameServerConnected() {},
        gameServerDisconnected(sender, reason) {
            assert.equal(sender, server)
            reasons.push(reason.type)
        }
    }
    server.setDelegate(delegate)
    const registration = server.registerNewGameUser("Bear")
    server.disconnect()
    await assert.rejects(registration, /Unable to connect/)
    assert.deepEqual(reasons, [GameServerDisconnectionReasonType.Requested])
    await assert.rejects(server.getMap("Terra-Central-City"), /request failed/)
})

test("invalid responses and request errors are reported", async () => {
    const { server, socket } = createServer()
    const mapRequest = server.getMap("Terra-Central-City")
    socket.receive({ type: "response", id: socket.messages[0].id, result: { tiles: { invalid: {} } } })
    await assert.rejects(mapRequest, /Invalid game server response/)
    const registration = server.registerNewGameUser("Bear")
    socket.receive({ type: "error", id: socket.messages[1].id })
    await assert.rejects(registration, /request failed/)
    server.disconnect()
})

test("two clients send hero updates and synchronize only the other player's transform", () => {
    const first = createServer()
    const second = createServer()
    const firstScene = new Map()
    const secondScene = new Map()
    function createSynchronizer(objects) {
        return new GameObjectsSceneSynchronizer({
            hasSceneObjectWithName: name => objects.has(name),
            addModelAt: model => objects.set(model.name, { ...model }),
            moveObject: ({ name, position }) => { objects.get(name).position = position },
            rotateObjectWithQuaternion: ({ name, rotation }) => { objects.get(name).quaternion = rotation },
            removeSceneObjectWithName: name => objects.delete(name)
        })
    }
    const firstSynchronizer = createSynchronizer(firstScene)
    const secondSynchronizer = createSynchronizer(secondScene)
    first.server.applyHeroUpdates(new HeroUpdate(new GameVector3D(3, 0, -2), new GameQuaternion(0, 1, 0, 0)))
    second.server.applyHeroUpdates(new HeroUpdate(new GameVector3D(-4, 0, 5), GameQuaternion.identity()))
    const objects = [
        { name: "First", type: "Hero", position: first.socket.messages[0].position, rotation: first.socket.messages[0].rotation },
        { name: "Second", type: "Hero", position: second.socket.messages[0].position, rotation: second.socket.messages[0].rotation }
    ]
    first.socket.receive({ type: "gameObjects", objects })
    second.socket.receive({ type: "gameObjects", objects })
    firstSynchronizer.synchronize(first.server.getGameObjects(), "First")
    secondSynchronizer.synchronize(second.server.getGameObjects(), "Second")
    assert.deepEqual(firstScene.get("gameObject:Second").position, new GameVector3D(-4, 0, 5))
    assert.deepEqual(secondScene.get("gameObject:First").quaternion, new GameQuaternion(0, 1, 0, 0))
    assert.equal(firstScene.has("gameObject:First"), false)
    assert.equal(secondScene.has("gameObject:Second"), false)
    first.socket.receive({ type: "gameObjects", objects: [objects[0]] })
    firstSynchronizer.synchronize(first.server.getGameObjects(), "First")
    assert.equal(firstScene.size, 0)
    first.server.disconnect()
    second.server.disconnect()
})
