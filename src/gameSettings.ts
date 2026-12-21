import { Utils } from "./utils.js";
import { debugPrint } from "./runtime.js";
export class GameSettings {
    declare mouseSensitivity: number;
    declare frameDelay: number;
    declare static databaseKey: string;
    static default() {
        return new GameSettings(4, 0);
    }
    static fromJson(savedGameSettings: unknown) {
        if (typeof savedGameSettings !== "object" || savedGameSettings === null) {
            return GameSettings.default();
        }
        const mouseSensitivity = Utils.numberOrConstant(
            "mouseSensitivity" in savedGameSettings ? savedGameSettings.mouseSensitivity : undefined, 1
        );
        const frameDelay = Utils.numberOrConstant(
            "frameDelay" in savedGameSettings ? savedGameSettings.frameDelay : undefined, 0
        );
        return new GameSettings(mouseSensitivity, frameDelay);
    }
    constructor(mouseSensitivity: number, frameDelay: number) {
        this.mouseSensitivity = mouseSensitivity;
        this.frameDelay = frameDelay;
    }
    save() {
        const serializedGameSettings = JSON.stringify(this);
        debugPrint(serializedGameSettings);
        window.localStorage.setItem(GameSettings.databaseKey, serializedGameSettings);
    }
    static loadOrDefault() {
        const savedGameSettingsJson = window.localStorage.getItem(GameSettings.databaseKey);
        const savedGameSettings: unknown = savedGameSettingsJson === null ? null : JSON.parse(savedGameSettingsJson);
        const gameSettings = savedGameSettings != null ? GameSettings.fromJson(savedGameSettings) : GameSettings.default();
        return gameSettings;
    }
}
GameSettings.databaseKey = "GameSettings";
