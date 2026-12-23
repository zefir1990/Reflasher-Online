import type { GameObject } from "./GameObject.js"
import type { GameObjectType } from "./GameObjectType.js"
import { GameVector3D } from "./GameVector3D.js"
import type { SceneController } from "./SceneController.js"

interface MapTravelButtonOptions {
    objectType: GameObjectType
    name: string
    destinationName: string
    destinationMapId: string
    backButtonName: string
}

export class MapTravelButton {
    private isVisible = false
    private menu?: HTMLDialogElement

    constructor(
        private readonly scene: Pick<SceneController, "addCssBillboard" | "updateCssBillboard" | "removeCssObjectWithName">,
        private readonly options: MapTravelButtonOptions,
        private readonly onTravel: (mapId: string) => void
    ) {}

    update(gameObjects: GameObject[]): void {
        const pad = gameObjects.find(gameObject => gameObject.type === this.options.objectType)
        if (!pad) {
            this.remove()
            return
        }
        if (!this.isVisible) {
            const button = document.createElement("button")
            button.type = "button"
            button.className = "mapTravelButton"
            button.textContent = this.options.name
            button.addEventListener("click", () => this.showMenu())
            this.scene.addCssBillboard(this.billboardName, button)
            this.isVisible = true
        }
        this.scene.updateCssBillboard(this.billboardName, new GameVector3D(
            pad.position.x, pad.position.y + 0.55, pad.position.z
        ))
    }

    remove(): void {
        this.closeMenu()
        if (this.isVisible) {
            this.scene.removeCssObjectWithName(this.billboardName)
            this.isVisible = false
        }
    }

    private get billboardName(): string {
        return `mapTravelButton:${this.options.objectType}`
    }

    private showMenu(): void {
        if (this.menu) {
            return
        }
        const menu = document.createElement("dialog")
        menu.className = "mapTravelMenu"
        menu.setAttribute("aria-label", this.options.name)
        const destination = document.createElement("button")
        destination.type = "button"
        destination.textContent = this.options.destinationName
        destination.addEventListener("click", () => {
            this.closeMenu()
            this.onTravel(this.options.destinationMapId)
        })
        const back = document.createElement("button")
        back.type = "button"
        back.textContent = this.options.backButtonName
        back.addEventListener("click", () => this.closeMenu())
        menu.append(destination, back)
        menu.addEventListener("close", () => {
            menu.remove()
            if (this.menu === menu) {
                this.menu = undefined
            }
        })
        this.menu = menu
        document.body.append(menu)
        menu.showModal()
    }

    private closeMenu(): void {
        const menu = this.menu
        if (menu) {
            this.menu = undefined
            menu.close()
            menu.remove()
        }
    }
}
