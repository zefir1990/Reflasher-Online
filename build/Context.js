import { SceneController } from './SceneController.js';
import { IdleState } from './IdleState.js';
import { GameData } from './GameData.js';
import { Translator } from './Translator.js';
import { BackgroundMusic } from './BackgroundMusic.js';
import { SimplePhysicsController } from './SimplePhysicsController.js';
import { GameSettings } from './GameSettings.js';
import { debugPrint } from './Runtime.js';
export class Context {
    constructor(debugEnabled, gameServer) {
        this.gameServer = gameServer;
        this.isRunning = false;
        this.translator = new Translator();
        this.canvas = document.querySelector("canvas");
        this.backgroundMusic = new BackgroundMusic("./music.mp3", 0.7);
        this.debugEnabled = debugEnabled;
        this.gameData = new GameData();
        this.state = new IdleState("Idle State", this);
        if (!this.canvas || this.canvas == undefined) {
            this.raiseCriticalError("1Canvas in NULL!!!!");
        }
        const canvas = this.canvas;
        const physicsController = new SimplePhysicsController();
        const gameSettings = GameSettings.default();
        this.sceneController = new SceneController(canvas, physicsController, false, gameSettings, false);
        debugPrint("Game Context Initialized...");
    }
    start(state) {
        this.state = state;
        this.isRunning = true;
        this.transitionTo(this.state);
    }
    raiseCriticalError(error) {
        if (this.debugEnabled) {
            console.error(error);
        }
        else {
            alert(String(error));
        }
        this.isRunning = false;
    }
    transitionTo(state) {
        debugPrint(`Transitioning to ${state.name}`);
        this.state = state;
        this.state.initialize(this.gameServer);
    }
    step() {
        this.state.step();
        this.sceneController.step();
    }
}
