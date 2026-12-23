import { strict as assert } from "node:assert"
import { test } from "node:test"
import { GameObject } from "../build/GameObject.js"
import { GameObjectType } from "../build/GameObjectType.js"
import { GameVector3D } from "../build/GameVector3D.js"
import { MapTravelButton } from "../build/MapTravelButton.js"

class TestElement extends EventTarget {
    children = []
    append(...children) {
        this.children.push(...children)
    }
    setAttribute() {}
    showModal() {}
    close() {
        this.dispatchEvent(new Event("close"))
    }
    remove() {}
    click() {
        this.dispatchEvent(new Event("click"))
    }
}

test("Return Pod displays a billboard and offers return and back actions", context => {
    const body = new TestElement()
    const previousDocument = globalThis.document
    globalThis.document = { body, createElement: () => new TestElement() }
    context.after(() => {
        globalThis.document = previousDocument
    })
    const billboards = new Map()
    const positions = new Map()
    const scene = {
        addCssBillboard: (name, element) => billboards.set(name, element),
        updateCssBillboard: (name, position) => positions.set(name, position),
        removeCssObjectWithName: name => billboards.delete(name)
    }
    const destinations = []
    const button = new MapTravelButton(scene, {
        objectType: GameObjectType.ReturnPad,
        name: "Return Pod",
        destinationName: "Terra Central City",
        destinationMapId: "Terra-Central-City",
        backButtonName: "Back"
    }, destination => destinations.push(destination))
    const pad = new GameObject("ReturnPad", new GameVector3D(2, 0, 0), GameObjectType.ReturnPad)
    button.update([pad])
    const billboard = billboards.get("mapTravelButton:ReturnPad")
    assert.equal(billboard.textContent, "Return Pod")
    assert.deepEqual(positions.get("mapTravelButton:ReturnPad"), new GameVector3D(2, 0.55, 0))
    billboard.click()
    const firstMenu = body.children[0]
    assert.deepEqual(firstMenu.children.map(child => child.textContent), ["Terra Central City", "Back"])
    firstMenu.children[1].click()
    assert.deepEqual(destinations, [])
    billboard.click()
    body.children[1].children[0].click()
    assert.deepEqual(destinations, ["Terra-Central-City"])
    button.update([])
    assert.equal(billboards.size, 0)
})
