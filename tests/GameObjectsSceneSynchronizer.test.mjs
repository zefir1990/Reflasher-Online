import { strict as assert } from "node:assert"
import { test } from "node:test"
import { GameQuaternion } from "../build/GameQuaternion.js"
import { GameObject } from "../build/GameObject.js"
import { GameObjectsSceneSynchronizer } from "../build/GameObjectsSceneSynchronizer.js"
import { GameVector3D } from "../build/GameVector3D.js"

class TestScene {
    objects = new Map()
    hasSceneObjectWithName(name) {
        return this.objects.has(name)
    }
    addModelAt(options) {
        this.objects.set(options.name, options)
    }
    moveObject({ name, position }) {
        this.objects.get(name).position = position
    }
    rotateObjectWithQuaternion({ name, rotation }) {
        this.objects.get(name).quaternion = rotation
    }
    removeSceneObjectWithName(name) {
        this.objects.delete(name)
    }
}

test("other game objects are added, moved, and removed without replacing the player", () => {
    const scene = new TestScene()
    const synchronizer = new GameObjectsSceneSynchronizer(scene)
    const player = new GameObject("Player", GameVector3D.zero())
    const other = new GameObject("Other", new GameVector3D(2, 0, 0))
    synchronizer.synchronize([player, other], player.name)
    assert.equal(scene.objects.size, 1)
    const model = scene.objects.get("gameObject:Other")
    assert.equal(model.modelName, GameObjectsSceneSynchronizer.bearModelName)
    assert.deepEqual(model.rotation, GameVector3D.zero())
    other.position.populate(new GameVector3D(4, 0, 1))
    other.rotation.populate(new GameQuaternion(0, 1, 0, 0))
    synchronizer.synchronize([player, other], player.name)
    assert.equal(scene.objects.get("gameObject:Other"), model)
    assert.deepEqual(model.position, new GameVector3D(4, 0, 1))
    assert.deepEqual(model.quaternion, new GameQuaternion(0, 1, 0, 0))
    synchronizer.synchronize([player], player.name)
    assert.equal(scene.objects.size, 0)
})

test("objects are recreated after the scene resets", () => {
    const scene = new TestScene()
    const synchronizer = new GameObjectsSceneSynchronizer(scene)
    const objects = [new GameObject("Other", GameVector3D.zero())]
    synchronizer.synchronize(objects, "Player")
    scene.objects.clear()
    synchronizer.reset()
    synchronizer.synchronize(objects, "Player")
    assert.ok(scene.objects.has("gameObject:Other"))
})
import { GameObjectType } from "../build/GameObjectType.js"

test("robots use the robot model and type changes replace the scene model", () => {
    const scene = new TestScene()
    const synchronizer = new GameObjectsSceneSynchronizer(scene)
    const position = GameVector3D.zero()
    synchronizer.synchronize([new GameObject("Other", position, GameObjectType.Robot)], "Player")
    const robot = scene.objects.get("gameObject:Other")
    assert.equal(robot.modelName, "site.zefir.reflasher.online.robot")
    synchronizer.synchronize([new GameObject("Other", position, GameObjectType.Hero)], "Player")
    assert.notEqual(scene.objects.get("gameObject:Other"), robot)
    assert.equal(scene.objects.get("gameObject:Other").modelName, GameObjectsSceneSynchronizer.bearModelName)
})

test("Flypods use the shark model", () => {
    const scene = new TestScene()
    const synchronizer = new GameObjectsSceneSynchronizer(scene)
    synchronizer.synchronize([new GameObject("Flypod", GameVector3D.zero(), GameObjectType.Flypod)], "Player")
    assert.equal(scene.objects.get("gameObject:Flypod").modelName, "space.demensdeum.arctica.enemy")
})

test("Return Pads use the travel pad model", () => {
    const scene = new TestScene()
    const synchronizer = new GameObjectsSceneSynchronizer(scene)
    synchronizer.synchronize([new GameObject("ReturnPad", GameVector3D.zero(), GameObjectType.ReturnPad)], "Player")
    assert.equal(scene.objects.get("gameObject:ReturnPad").modelName, GameObjectsSceneSynchronizer.flypodModelName)
})
