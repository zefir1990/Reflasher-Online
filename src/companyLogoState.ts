import { InGameState } from "./inGameState.js";
import { State } from "./state.js";
import { Utils } from "./utils.js";
import type { Context } from "./context.js";
export class CompanyLogoState extends State {
    declare switchMillisecondsTimeout: number;
    declare startDate: Date;
    constructor(name: string, context: Context) {
        super(name, context);
        this.switchMillisecondsTimeout = 2069;
        this.startDate = new Date();
    }
    initialize() {
    }
    step() {
        const companyLogoLoaded = document.global_gameplay_companyLogoLoaded;
        const diffMilliseconds = Math.abs((new Date().getTime() - this.startDate.getTime()));
        if (diffMilliseconds > this.switchMillisecondsTimeout) {
            Utils.hideHtmlElement({ name: "companyLogoContainer" });
            const inGameState = new InGameState("InGameState", this.context.canvas, this.context);
            this.context.transitionTo(inGameState);
        }
        else if (companyLogoLoaded == true) {
            Utils.showHtmlFlexElement({ name: "companyLogoContainer" });
        }
    }
}
