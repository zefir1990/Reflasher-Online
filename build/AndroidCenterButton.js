import { GameObjectType } from "./GameObjectType.js";
import { GameVector3D } from "./GameVector3D.js";
export class AndroidCenterButton {
    constructor(scene) {
        this.scene = scene;
        this.isVisible = false;
        this.billboardName = "androidCenterButton";
    }
    update(gameObjects) {
        const androidCenter = gameObjects.find(gameObject => gameObject.type === GameObjectType.AndroidCenter);
        if (!androidCenter) {
            this.remove();
            return;
        }
        if (!this.isVisible) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "mapTravelButton";
            button.textContent = androidCenter.name;
            this.scene.addCssBillboard(this.billboardName, button);
            this.isVisible = true;
        }
        this.scene.updateCssBillboard(this.billboardName, new GameVector3D(androidCenter.position.x, androidCenter.position.y + 0.55, androidCenter.position.z));
    }
    remove() {
        if (this.isVisible) {
            this.scene.removeCssObjectWithName(this.billboardName);
            this.isVisible = false;
        }
    }
}
