import { GameVector3D } from "./GameVector3D.js";
export class MapTravelButton {
    constructor(scene, options, onTravel) {
        this.scene = scene;
        this.options = options;
        this.onTravel = onTravel;
        this.isVisible = false;
    }
    update(gameObjects) {
        const pad = gameObjects.find(gameObject => gameObject.type === this.options.objectType);
        if (!pad) {
            this.remove();
            return;
        }
        if (!this.isVisible) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "mapTravelButton";
            button.textContent = this.options.name;
            button.addEventListener("click", () => this.showMenu());
            this.scene.addCssBillboard(this.billboardName, button);
            this.isVisible = true;
        }
        this.scene.updateCssBillboard(this.billboardName, new GameVector3D(pad.position.x, pad.position.y + 0.55, pad.position.z));
    }
    remove() {
        this.closeMenu();
        if (this.isVisible) {
            this.scene.removeCssObjectWithName(this.billboardName);
            this.isVisible = false;
        }
    }
    get billboardName() {
        return `mapTravelButton:${this.options.objectType}`;
    }
    showMenu() {
        if (this.menu) {
            return;
        }
        const menu = document.createElement("dialog");
        menu.className = "mapTravelMenu";
        menu.setAttribute("aria-label", this.options.name);
        const destination = document.createElement("button");
        destination.type = "button";
        destination.textContent = this.options.destinationName;
        destination.addEventListener("click", () => {
            this.closeMenu();
            this.onTravel(this.options.destinationMapId);
        });
        const back = document.createElement("button");
        back.type = "button";
        back.textContent = this.options.backButtonName;
        back.addEventListener("click", () => this.closeMenu());
        menu.append(destination, back);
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
