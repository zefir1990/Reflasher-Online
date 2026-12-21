import { strict as assert } from "node:assert"
import { test } from "node:test"
import { GameLoop } from "../build/GameLoop.js"

test("the game loop limits steps to 60 FPS and stops when the context stops", () => {
    const frames = []
    let steps = 0
    const context = {
        isRunning: true,
        step() {
            steps++
        }
    }
    const loop = new GameLoop(context, callback => frames.push(callback))
    loop.start()
    frames.shift()(10)
    assert.equal(steps, 0)
    frames.shift()(20)
    assert.equal(steps, 1)
    frames.shift()(30)
    assert.equal(steps, 1)
    frames.shift()(34)
    assert.equal(steps, 2)
    context.isRunning = false
    frames.shift()(50)
    assert.equal(steps, 2)
    assert.equal(frames.length, 0)
})
