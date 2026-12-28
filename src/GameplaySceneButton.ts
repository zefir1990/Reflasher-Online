import type { Vector3Position } from "./GameTypes.js"
import type { SceneController } from "./SceneController.js"
import { Utils } from "./Utils.js"
export class GameplaySceneButton {
    private isVisible = false
    private readonly billboardName: string
    constructor(
        private readonly sceneController: Pick<SceneController, "addCssBillboard" | "updateCssBillboard" | "removeCssObjectWithName">,
        private readonly title: string,
        private readonly action: () => void
    ) {
        this.billboardName = `gameplaySceneButton:${Utils.generateUUID()}`
    }
    showAt(position: Vector3Position): void {
        if (!this.isVisible) {
            const buttonElement = document.createElement("button")
            buttonElement.type = "button"
            buttonElement.className = "gamePlayUIButton"
            buttonElement.textContent = this.title
            buttonElement.addEventListener("click", () => {
                this.action()
            })
            this.sceneController.addCssBillboard(this.billboardName, buttonElement)
            this.isVisible = true
        }
        this.sceneController.updateCssBillboard(this.billboardName, position)
    }
    remove(): void {
        if (this.isVisible) {
            this.sceneController.removeCssObjectWithName(this.billboardName)
            this.isVisible = false
        }
    }
}
