import { strict as assert } from "node:assert"
import { test } from "node:test"
import { GameQuaternion } from "../build/GameQuaternion.js"

test("Euler rotations produce unit quaternions", () => {
    assert.deepEqual(GameQuaternion.fromEuler({ x: 0, y: 0, z: 0 }), GameQuaternion.identity())
    const rotation = GameQuaternion.fromEuler({ x: 0, y: Math.PI, z: 0 })
    assert.ok(Math.abs(rotation.y - 1) < 0.000001)
    assert.ok(Math.abs(rotation.w) < 0.000001)
})
