import { Context } from "./Context.js"
import { raiseCriticalError } from "./Runtime.js"
import { CompanyLogoState } from "./CompanyLogoState.js"
import { GameLoop } from "./GameLoop.js"
import { SinglePlayerGameServer } from "./SinglePlayerGameServer.js"
import { WebsocketsGameServer } from "./WebsocketsGameServer.js"
import { TranslationFactory } from "./TranslationFactory.js"
import { StateName } from "./StateName.js"
function main(options: { debugEnabled?: string } = {}) {
    const debugEnabled = options["debugEnabled"] === "true"
    const translation = TranslationFactory.translationInstanceFromClientLocale()
    const canvas = document.querySelector("canvas")
    if (!canvas) {
        raiseCriticalError(translation.canvasIsNullError)
        return
    }
    const context = new Context(canvas, debugEnabled, translation)
    const startState = new CompanyLogoState(StateName.CompanyLogo, context)
    const serverUrl = new URLSearchParams(window.location.search).get("server")
    const gameServer = serverUrl
        ? new WebsocketsGameServer(translation, serverUrl)
        : new SinglePlayerGameServer(translation)
    context.start(startState, gameServer)
    new GameLoop(context).start()
}
main()
