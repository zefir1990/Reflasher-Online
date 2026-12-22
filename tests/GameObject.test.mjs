import { strict as assert } from "node:assert"
import { test } from "node:test"
import { GameObject } from "../build/GameObject.js"
import { GameObjectType } from "../build/GameObjectType.js"
import { GameVector3D } from "../build/GameVector3D.js"

test("a game object has a name and a three-dimensional position", () => {
    const position = new GameVector3D(2, 3, 4)
    const gameObject = new GameObject("Hero", position)
    assert.equal(gameObject.name, "Hero")
    assert.equal(gameObject.position, position)
    assert.equal(gameObject.type, GameObjectType.Hero)
})
