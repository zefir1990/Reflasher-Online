import { InGameState } from "./InGameState.js"
import { State } from "./State.js"
import { Utils } from "./Utils.js"
import type { Context } from "./Context.js"
import { StateName } from "./StateName.js"
export class CompanyLogoState extends State {
    private declare switchMillisecondsTimeout: number
    private declare startDate: Date
    constructor(name: StateName, context: Context) {
        super(name, context)
        this.switchMillisecondsTimeout = 2069
        this.startDate = new Date()
    }
    initialize() {
    }
    step() {
        const companyLogoLoaded = document.global_gameplay_companyLogoLoaded
        const diffMilliseconds = Math.abs((new Date().getTime() - this.startDate.getTime()))
        if (diffMilliseconds > this.switchMillisecondsTimeout) {
            Utils.hideHtmlElement({ name: "companyLogoContainer" })
            const inGameState = new InGameState(StateName.InGame, this.context.canvas, this.context)
            this.context.transitionTo(inGameState)
        }
        else if (companyLogoLoaded == true) {
            Utils.showHtmlFlexElement({ name: "companyLogoContainer" })
        }
    }
}
