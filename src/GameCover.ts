import { Utils } from "./Utils.js"
export class GameCover {
    private declare visibleMilliseconds: number
    private declare visibleSinceMilliseconds: number
    private declare isVisible: boolean
    constructor(visibleMilliseconds: number) {
        this.visibleMilliseconds = visibleMilliseconds
        this.visibleSinceMilliseconds = 0
        this.isVisible = false
    }
    show() {
        this.visibleSinceMilliseconds = Utils.timestamp()
        this.isVisible = true
        this.setElementDisplay("block")
    }
    hide() {
        this.isVisible = false
        this.visibleSinceMilliseconds = 0
        this.setElementDisplay("none")
    }
    shouldHide() {
        if (this.isVisible == false) {
            return false
        }
        const elapsedMilliseconds = Utils.timestamp() - this.visibleSinceMilliseconds
        return elapsedMilliseconds >= this.visibleMilliseconds
    }
    setElementDisplay(display: string) {
        const gameCoverElement = document.querySelector<HTMLElement>(".gameCover")
        if (gameCoverElement == null) {
            return
        }
        gameCoverElement.style.display = display
    }
}
