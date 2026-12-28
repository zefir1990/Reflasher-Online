import { Utils } from "./Utils.js";
export class GameplaySceneButton {
    constructor(sceneController, title, action) {
        this.sceneController = sceneController;
        this.title = title;
        this.action = action;
        this.isVisible = false;
        this.billboardName = `gameplaySceneButton:${Utils.generateUUID()}`;
    }
    showAt(position) {
        if (!this.isVisible) {
            const buttonElement = document.createElement("button");
            buttonElement.type = "button";
            buttonElement.className = "gamePlayUIButton";
            buttonElement.textContent = this.title;
            buttonElement.addEventListener("click", () => {
                this.action();
            });
            this.sceneController.addCssBillboard(this.billboardName, buttonElement);
            this.isVisible = true;
        }
        this.sceneController.updateCssBillboard(this.billboardName, position);
    }
    remove() {
        if (this.isVisible) {
            this.sceneController.removeCssObjectWithName(this.billboardName);
            this.isVisible = false;
        }
    }
}
