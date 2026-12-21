import type * as GameTypes from "./gameTypes.js";
import { SceneObjectCommand } from "./sceneObjectCommand.js";
export class SceneObjectCommandTranslate extends SceneObjectCommand {
    declare translate: GameTypes.Vector3Position;
    constructor(name: string, time: number, translate: GameTypes.Vector3Position, nextCommandName: string | undefined) {
        super(name, time, nextCommandName);
        this.translate = translate;
    }
}
