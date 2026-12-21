import { SceneController } from './SceneController.js';
import { IdleState } from './IdleState.js';
import { GameData } from './GameData.js';
import { BackgroundMusic } from './BackgroundMusic.js';
import { SimplePhysicsController } from './SimplePhysicsController.js';
import { GameSettings } from './GameSettings.js';
import { debugPrint } from './Runtime.js';
import { StateName } from "./StateName.js";
export class Context {
    constructor(canvas, debugEnabled, gameServer, translation) {
        this.gameServer = gameServer;
        this.translation = translation;
        this.isRunning = false;
        this.canvas = canvas;
        this.backgroundMusic = new BackgroundMusic("./music.mp3", 0.7);
        this.debugEnabled = debugEnabled;
        this.gameData = new GameData();
        this.state = new IdleState(StateName.Idle, this);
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
