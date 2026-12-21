import { SceneController } from './SceneController.js'
import { IdleState } from './IdleState.js'
import { GameData } from './GameData.js'
import { BackgroundMusic } from './BackgroundMusic.js'
import { SimplePhysicsController } from './SimplePhysicsController.js'
import { GameSettings } from './GameSettings.js'
import { debugPrint } from './Runtime.js'
import type { GameState } from "./GameTypes.js"
import type { GameServer } from "./GameServer.js"
import type { GameServerDelegate } from "./GameServerDelegate.js"
import type { GameServerDisconnectionReason } from "./GameServerDisconnectionReason.js"
import type { Translation } from "./Translation.js"
import { StateName } from "./StateName.js"
export class Context implements GameServerDelegate {
    declare isRunning: boolean
    declare canvas: HTMLCanvasElement
    private declare backgroundMusic: BackgroundMusic
    private declare debugEnabled: boolean
    private declare gameData: GameData
    private declare state: GameState
    declare sceneController: SceneController
    declare gameServer: GameServer
    constructor(canvas: HTMLCanvasElement, debugEnabled: boolean, readonly translation: Translation) {
        this.isRunning = false
        this.canvas = canvas
        this.backgroundMusic = new BackgroundMusic("./music.mp3", 0.7)
        this.debugEnabled = debugEnabled
        this.gameData = new GameData()
        this.state = new IdleState(StateName.Idle, this)
        const physicsController = new SimplePhysicsController()
        const gameSettings = GameSettings.default()
        this.sceneController = new SceneController(canvas, physicsController, false, gameSettings, false)
        debugPrint("Game Context Initialized...")
    }
    start(state: GameState, gameServer: GameServer) {
        this.gameServer = gameServer
        gameServer.setDelegate(this)
        this.state = state
        this.isRunning = true
        gameServer.connect()
    }
    gameServerConnected(sender: GameServer): void {
        if (sender === this.gameServer) {
            this.transitionTo(this.state)
        }
    }
    gameServerDisconnected(sender: GameServer, reason: GameServerDisconnectionReason): void {
        if (sender === this.gameServer) {
            this.isRunning = false
        }
    }
    raiseCriticalError(error: unknown) {
        if (this.debugEnabled) {
            console.error(error)
        }
        else {
            alert(String(error))
        }
        this.isRunning = false
    }
    transitionTo(state: GameState) {
        debugPrint(`Transitioning to ${state.name}`)
        this.state = state
        this.state.initialize(this.gameServer)
    }
    step() {
        this.state.step()
        this.sceneController.step()
    }
}
