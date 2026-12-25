import { strict as assert } from "node:assert"
import { test } from "node:test"
import { EnglishTranslation } from "../build/EnglishTranslation.js"
import { RussianTranslation } from "../build/RussianTranslation.js"
import { GameMap } from "../build/GameMap.js"
import { GameServer } from "../build/GameServer.js"
import { GameServerDisconnectionReasonType } from "../build/GameServerDisconnectionReason.js"
import { GameServerRequestResponseType } from "../build/GameServerRequestResponse.js"
import { SinglePlayerGameServer } from "../build/SinglePlayerGameServer.js"
import { GameVector2D } from "../build/GameVector2D.js"
import { GameVector3D } from "../build/GameVector3D.js"
import { HeroUpdate } from "../build/HeroUpdate.js"
import { GameQuaternion } from "../build/GameQuaternion.js"
import { GameObject } from "../build/GameObject.js"
import { GameObjectType } from "../build/GameObjectType.js"

test("the server connects and disconnects", () => {
    const server = new SinglePlayerGameServer(new EnglishTranslation())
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
    const server = new SinglePlayerGameServer(new EnglishTranslation())
    assert.deepEqual(server.getGameObjects(), [
        new GameObject("test-game-object", GameVector3D.zero(), GameObjectType.Robot),
        new GameObject("Flypod", new GameVector3D(1, 0, 0), GameObjectType.Flypod),
        new GameObject("Android Center", new GameVector3D(2, 0, 0), GameObjectType.AndroidCenter)
    ])
})

test("the server registers unique nonempty user names", () => {
    const server = new SinglePlayerGameServer(new EnglishTranslation())
    assert.deepEqual(server.registerNewGameUser("Hero"), { type: GameServerRequestResponseType.OK })
    assert.deepEqual(server.registerNewGameUser("Hero"), { type: GameServerRequestResponseType.Fail, message: "User name already exists" })
    assert.deepEqual(server.registerNewGameUser(""), { type: GameServerRequestResponseType.Fail, message: "User name must not be empty" })
    assert.deepEqual(server.registerNewGameUser("Bear"), { type: GameServerRequestResponseType.OK })
    const gameObjects = server.getGameObjects()
    assert.deepEqual(gameObjects.map(gameObject => gameObject.name), ["test-game-object", "Flypod", "Android Center", "Hero", "Bear"])
    assert.ok(gameObjects.every(gameObject => gameObject instanceof GameObject))
    assert.deepEqual(gameObjects.slice(3).map(gameObject => gameObject.position), [GameVector3D.zero(), GameVector3D.zero()])
    assert.notEqual(gameObjects[3].position, gameObjects[4].position)
})

test("the server preserves player names exactly", () => {
    const server = new SinglePlayerGameServer(new EnglishTranslation())
    server.registerNewGameUser(" Hero ")
    assert.equal(server.getGameObjects()[3].name, " Hero ")
    assert.deepEqual(server.registerNewGameUser("Hero"), { type: GameServerRequestResponseType.OK })
})

test("entering a map resets the player and hides objects from the previous map", () => {
    const server = new SinglePlayerGameServer(new EnglishTranslation())
    server.registerNewGameUser("Hero")
    server.applyHeroUpdates(new HeroUpdate(new GameVector3D(4, 0, 2), GameQuaternion.identity()))
    server.enterMap("Battleground")
    assert.deepEqual(server.getGameObjects().map(gameObject => gameObject.name), ["ReturnPad", "Hero", "Machine:Hero"])
    assert.deepEqual(server.getGameObjects().find(gameObject => gameObject.name === "Hero").position, GameVector3D.zero())
    assert.equal(server.getGameObjects()[0].type, GameObjectType.ReturnPad)
    assert.deepEqual(server.getGameObjects()[0].position, new GameVector3D(2, 0, 0))
    assert.equal(server.getMap("Battleground").tileAt({ position: new GameVector2D(2, 0) }).isSolid, false)
    server.enterMap("Terra-Central-City")
    assert.ok(server.getGameObjects().some(gameObject => gameObject.type === GameObjectType.Flypod))
})

test("the server applies the hero position to the registered player", () => {
    const server = new SinglePlayerGameServer(new EnglishTranslation())
    const position = new GameVector3D(3, 1, -2)
    server.applyHeroUpdates(new HeroUpdate(position, new GameQuaternion(0, 1, 0, 0)))
    server.registerNewGameUser("First")
    server.registerNewGameUser("Second")
    server.applyHeroUpdates(new HeroUpdate(position, new GameQuaternion(0, 1, 0, 0)))
    const [, , , firstPlayer, secondPlayer] = server.getGameObjects()
    assert.deepEqual(firstPlayer.position, GameVector3D.zero())
    assert.deepEqual(secondPlayer.position, position)
    assert.deepEqual(secondPlayer.rotation, new GameQuaternion(0, 1, 0, 0))
    position.x = 10
    assert.equal(secondPlayer.position.x, 3)
})

test("server errors use the supplied translation", () => {
    const translation = new RussianTranslation()
    const server = new SinglePlayerGameServer(translation)
    assert.equal(server.registerNewGameUser("").message, translation.userNameIsEmptyError)
    server.registerNewGameUser("Hero")
    assert.equal(server.registerNewGameUser("Hero").message, translation.userNameAlreadyExistsError)
    assert.notEqual(translation.userNameIsEmptyError, new EnglishTranslation().userNameIsEmptyError)
    assert.notEqual(translation.userNameAlreadyExistsError, new EnglishTranslation().userNameAlreadyExistsError)
})

test("the server generates and caches maps by identifier", context => {
    context.mock.method(Math, "random", () => 0.5)
    const bounds = { minimumX: -2, maximumX: 2, minimumY: -2, maximumY: 2 }
    const server = new SinglePlayerGameServer(new EnglishTranslation(), bounds)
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
    const server = new SinglePlayerGameServer(new EnglishTranslation())
    const map = server.getMap("walls")
    assert.equal(map.tileAt({ position: new GameVector2D(2, 2) })?.isSolid, true)
    assert.equal(map.tileAt({ position: new GameVector2D(0, 0) })?.isSolid, false)
    map.setApple({ position: new GameVector2D(0, 0) })
    assert.equal(server.getMap("walls").tileAt({ position: new GameVector2D(0, 0) })?.isApple(), true)
})
