import { strict as assert } from "node:assert"
import { test } from "node:test"
import { GameMap } from "../build/GameMap.js"
import { GameObject } from "../build/GameObject.js"
import { GameObjectType } from "../build/GameObjectType.js"
import { GameVector3D } from "../build/GameVector3D.js"
import { TestRobotMovement } from "../build/TestRobotMovement.js"

test("the robot follows a half-cell-radius circle from the origin", () => {
    const map = new GameMap()
    for (const x of [-1, 0, 1]) {
        for (const y of [-1, 0, 1]) {
            map.setFloor({ position: { x, y } })
        }
    }
    const robot = new GameObject("test-game-object", GameVector3D.zero(), GameObjectType.Robot)
    const movement = new TestRobotMovement()
    let maximumX = 0
    let minimumX = 0
    for (let step = 0; step < 39; step++) {
        movement.step(robot, map, 0.1)
        assert.ok(Math.abs(Math.hypot(robot.position.x, robot.position.z - 0.5) - 0.5) < 0.000001)
        maximumX = Math.max(maximumX, robot.position.x)
        minimumX = Math.min(minimumX, robot.position.x)
    }
    assert.ok(maximumX > 0.49)
    assert.ok(minimumX < -0.49)
    assert.ok(Math.hypot(robot.position.x, robot.position.z) < 0.05)
})

test("the robot reverses before entering a wall or an unknown tile", () => {
    const map = new GameMap()
    map.setFloor({ position: { x: 0, y: 0 } })
    map.setWall({ position: { x: 1, y: 0 } })
    const robot = new GameObject("test-game-object", GameVector3D.zero(), GameObjectType.Robot)
    const movement = new TestRobotMovement()
    for (let step = 0; step < 100; step++) {
        movement.step(robot, map, 0.1)
        assert.ok(robot.position.x < 0.3)
        assert.ok(robot.position.z < 0.3)
    }
})
