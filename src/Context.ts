import { SceneController } from './SceneController.js'
import { IdleState } from './IdleState.js'
import { GameData } from './GameData.js'
import { BackgroundMusic } from './BackgroundMusic.js'
import { SimplePhysicsController } from './SimplePhysicsController.js'
import { GameSettings } from './GameSettings.js'
import { debugPrint } from './Runtime.js'
import type { GameState } from "./GameTypes.js"
import type { Translation } from "./Translation.js"
import { StateName } from "./StateName.js"
export class Context {
    declare isRunning: boolean
    declare canvas: HTMLCanvasElement
    private declare backgroundMusic: BackgroundMusic
    private declare debugEnabled: boolean
    private declare gameData: GameData
    private declare state: GameState
    declare sceneController: SceneController
    constructor(canvas: HTMLCanvasElement, debugEnabled: boolean, readonly translation: Translation) {
        this.isRunning = false
        this.canvas = canvas
        this.backgroundMusic = new BackgroundMusic("./music.mp3", 0.0)
        this.debugEnabled = debugEnabled
        this.gameData = new GameData()
        this.state = new IdleState(StateName.Idle, this)
        const physicsController = new SimplePhysicsController()
        const gameSettings = GameSettings.default()
        this.sceneController = new SceneController(canvas, physicsController, false, gameSettings, false)
        debugPrint("Game Context Initialized...")
    }
    start(state: GameState) {
        this.isRunning = true
        this.transitionTo(state)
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
        this.state.initialize()
    }
    step() {
        this.state.step()
        this.sceneController.step()
    }
}
