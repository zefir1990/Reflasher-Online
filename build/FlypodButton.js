import { GameObjectType } from "./GameObjectType.js";
import { GameVector3D } from "./GameVector3D.js";
export class FlypodButton {
    static { this.billboardName = "flypodButton"; }
    constructor(scene) {
        this.scene = scene;
        this.isVisible = false;
    }
    update(gameObjects) {
        const flypod = gameObjects.find(gameObject => gameObject.type === GameObjectType.Flypod);
        if (!flypod) {
            this.remove();
            return;
        }
        if (!this.isVisible) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "flypodButton";
            button.textContent = "Flypod";
            button.addEventListener("click", () => window.alert("Flypod clicked"));
            this.scene.addCssBillboard(FlypodButton.billboardName, button);
            this.isVisible = true;
        }
        this.scene.updateCssBillboard(FlypodButton.billboardName, new GameVector3D(flypod.position.x, flypod.position.y + 0.55, flypod.position.z));
    }
    remove() {
        if (this.isVisible) {
            this.scene.removeCssObjectWithName(FlypodButton.billboardName);
            this.isVisible = false;
        }
    }
}
