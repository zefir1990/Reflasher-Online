import type { GameObject } from "./GameObject.js"
import { GameObjectType } from "./GameObjectType.js"
import { GameVector3D } from "./GameVector3D.js"
import type { SceneController } from "./SceneController.js"

export class FlypodButton {
    private static readonly billboardName = "flypodButton"
    private isVisible = false

    constructor(private readonly scene: Pick<SceneController, "addCssBillboard" | "updateCssBillboard" | "removeCssObjectWithName">) {}

    update(gameObjects: GameObject[]): void {
        const flypod = gameObjects.find(gameObject => gameObject.type === GameObjectType.Flypod)
        if (!flypod) {
            this.remove()
            return
        }
        if (!this.isVisible) {
            const button = document.createElement("button")
            button.type = "button"
            button.className = "flypodButton"
            button.textContent = "Flypod"
            button.addEventListener("click", () => window.alert("Flypod clicked"))
            this.scene.addCssBillboard(FlypodButton.billboardName, button)
            this.isVisible = true
        }
        this.scene.updateCssBillboard(FlypodButton.billboardName, new GameVector3D(
            flypod.position.x, flypod.position.y + 0.55, flypod.position.z
        ))
    }

    remove(): void {
        if (this.isVisible) {
            this.scene.removeCssObjectWithName(FlypodButton.billboardName)
            this.isVisible = false
        }
    }
}
