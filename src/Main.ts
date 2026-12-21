import { Context } from "./Context.js"
import { raiseCriticalError } from "./Runtime.js"
import { CompanyLogoState } from "./CompanyLogoState.js"
import { GameLoop } from "./GameLoop.js"
function main(options: { debugEnabled?: string } = {}) {
    const debugEnabled = options["debugEnabled"] === "true"
    const context = new Context(debugEnabled)
    const canvas = context.canvas
    if (canvas) {
        const startState = new CompanyLogoState("CompanyLogo", context)
        context.start(startState)
        new GameLoop(context).start()
    }
    else {
        raiseCriticalError("Can't start game Canvas is null!!!")
    }
}
main()
