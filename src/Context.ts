import { SceneController } from './SceneController.js'
import { IdleState } from './IdleState.js'
import { GameData } from './GameData.js'
import { BackgroundMusic } from './BackgroundMusic.js'
import { SimplePhysicsController } from './SimplePhysicsController.js'
import { GameSettings } from './GameSettings.js'
import { debugPrint } from './Runtime.js'
import type { GameState } from "./GameTypes.js"
import type { GameServer } from "./GameServer.js"
import type { Translation } from "./Translation.js"
import { StateName } from "./StateName.js"
export class Context {
    declare isRunning: boolean
    declare canvas: HTMLCanvasElement
    declare backgroundMusic: BackgroundMusic
    declare debugEnabled: boolean
    declare gameData: GameData
    declare state: GameState
    declare sceneController: SceneController
    constructor(canvas: HTMLCanvasElement, debugEnabled: boolean, readonly gameServer: GameServer, readonly translation: Translation) {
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
    start(state: GameState) {
        this.state = state
        this.isRunning = true
        this.transitionTo(this.state)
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
