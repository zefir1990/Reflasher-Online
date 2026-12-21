import { SceneController } from './SceneController.js'
import { IdleState } from './IdleState.js'
import { GameData } from './GameData.js'
import { Translator } from './Translator.js'
import { BackgroundMusic } from './BackgroundMusic.js'
import { SimplePhysicsController } from './SimplePhysicsController.js'
import { GameSettings } from './GameSettings.js'
import { debugPrint } from './Runtime.js'
import type { GameState } from "./GameTypes.js"
import type { GameServer } from "./GameServer.js"
export class Context {
    declare isRunning: boolean
    declare translator: Translator
    declare canvas: HTMLCanvasElement
    declare backgroundMusic: BackgroundMusic
    declare debugEnabled: boolean
    declare gameData: GameData
    declare state: GameState
    declare sceneController: SceneController
    constructor(debugEnabled: boolean, readonly gameServer: GameServer) {
        this.isRunning = false
        this.translator = new Translator()
        this.canvas = document.querySelector("canvas")!
        this.backgroundMusic = new BackgroundMusic("./music.mp3", 0.7)
        this.debugEnabled = debugEnabled
        this.gameData = new GameData()
        this.state = new IdleState("Idle State", this)
        if (!this.canvas || this.canvas == undefined) {
            this.raiseCriticalError("1Canvas in NULL!!!!")
        }
        const canvas = this.canvas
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
