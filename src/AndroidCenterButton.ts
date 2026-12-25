import type { GameObject } from "./GameObject.js"
import { GameObjectType } from "./GameObjectType.js"
import { GameVector3D } from "./GameVector3D.js"
import type { SceneController } from "./SceneController.js"

export class AndroidCenterButton {
    private isVisible = false
    private readonly billboardName = "androidCenterButton"

    constructor(
        private readonly scene: Pick<SceneController, "addCssBillboard" | "updateCssBillboard" | "removeCssObjectWithName">
    ) {}

    update(gameObjects: GameObject[]): void {
        const androidCenter = gameObjects.find(gameObject => gameObject.type === GameObjectType.AndroidCenter)
        if (!androidCenter) {
            this.remove()
            return
        }
        if (!this.isVisible) {
            const button = document.createElement("button")
            button.type = "button"
            button.className = "mapTravelButton"
            button.textContent = androidCenter.name
            this.scene.addCssBillboard(this.billboardName, button)
            this.isVisible = true
        }
        this.scene.updateCssBillboard(this.billboardName, new GameVector3D(
            androidCenter.position.x, androidCenter.position.y + 0.55, androidCenter.position.z
        ))
    }

    remove(): void {
        if (this.isVisible) {
            this.scene.removeCssObjectWithName(this.billboardName)
            this.isVisible = false
        }
    }
}
