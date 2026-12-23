import { GameObjectType } from "./GameObjectType.js";
import { GameVector3D } from "./GameVector3D.js";
export class FlypodButton {
    static { this.billboardName = "flypodButton"; }
    constructor(scene, onTravel) {
        this.scene = scene;
        this.onTravel = onTravel;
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
            button.addEventListener("click", () => this.showMenu());
            this.scene.addCssBillboard(FlypodButton.billboardName, button);
            this.isVisible = true;
        }
        this.scene.updateCssBillboard(FlypodButton.billboardName, new GameVector3D(flypod.position.x, flypod.position.y + 0.55, flypod.position.z));
    }
    remove() {
        this.closeMenu();
        if (this.isVisible) {
            this.scene.removeCssObjectWithName(FlypodButton.billboardName);
            this.isVisible = false;
        }
    }
    showMenu() {
        if (this.menu) {
            return;
        }
        const menu = document.createElement("dialog");
        menu.className = "flypodMenu";
        menu.setAttribute("aria-label", "Flypod");
        const battleground = document.createElement("button");
        battleground.type = "button";
        battleground.textContent = "Battleground";
        battleground.addEventListener("click", () => {
            this.closeMenu();
            this.onTravel("Battleground");
        });
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.textContent = "Cancel";
        cancel.addEventListener("click", () => this.closeMenu());
        menu.append(battleground, cancel);
        menu.addEventListener("close", () => {
            menu.remove();
            if (this.menu === menu) {
                this.menu = undefined;
            }
        });
        this.menu = menu;
        document.body.append(menu);
        menu.showModal();
    }
    closeMenu() {
        const menu = this.menu;
        if (menu) {
            this.menu = undefined;
            menu.close();
            menu.remove();
        }
    }
}
