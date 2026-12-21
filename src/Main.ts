import { Context } from "./Context.js"
import { raiseCriticalError } from "./Runtime.js"
import { CompanyLogoState } from "./CompanyLogoState.js"
import { GameLoop } from "./GameLoop.js"
import { SinglePlayerGameServer } from "./SinglePlayerGameServer.js"
function main(options: { debugEnabled?: string } = {}) {
    const debugEnabled = options["debugEnabled"] === "true"
    const canvas = document.querySelector("canvas")
    if (!canvas) {
        raiseCriticalError("Can't start game Canvas is null!!!")
        return
    }
    const context = new Context(canvas, debugEnabled, new SinglePlayerGameServer())
    const startState = new CompanyLogoState("CompanyLogo", context)
    context.start(startState)
    new GameLoop(context).start()
}
main()
