import { State } from "./State.js"
import { StateName } from "./StateName.js"
import { InGameState } from "./InGameState.js"
import { SinglePlayerGameServer } from "./SinglePlayerGameServer.js"
import { WebsocketsGameServer } from "./WebsocketsGameServer.js"
import type { Context } from "./Context.js"
import type { GameServer } from "./GameServer.js"

export class MainMenuState extends State {
    private declare menu: HTMLElement

    constructor(name: StateName, context: Context, private readonly message?: string) {
        super(name, context)
    }

    override initialize(): void {
        this.menu = document.createElement("div")
        this.menu.className = "mainMenu"
        if (this.message) {
            const message = document.createElement("p")
            message.className = "mainMenuMessage"
            message.textContent = this.message
            message.setAttribute("role", "alert")
            this.menu.append(message)
        }
        this.addButton("Singleplayer", () => new SinglePlayerGameServer(this.context.translation))
        this.addButton("Multiplayer", () => new WebsocketsGameServer(this.context.translation, this.serverUrl()))
        document.body.append(this.menu)
    }

    step(): void {}

    private addButton(title: string, createServer: () => GameServer): void {
        const button = document.createElement("button")
        button.type = "button"
        button.textContent = title
        button.addEventListener("click", () => {
            const server = createServer()
            this.menu.remove()
            this.context.transitionTo(new InGameState(StateName.InGame, this.context.canvas, this.context, server))
        }, { once: true })
        this.menu.append(button)
    }

    private serverUrl(): string {
        const configuredUrl = new URLSearchParams(window.location.search).get("server")
        if (configuredUrl) {
            return configuredUrl
        }
        const serverUrl = new URL(window.location.href)
        serverUrl.protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
        serverUrl.port = "8081"
        serverUrl.pathname = "/"
        serverUrl.search = ""
        serverUrl.hash = ""
        return serverUrl.href
    }
}
