import type * as GameTypes from "./gameTypes.js";
import { SceneObjectCommand } from "./sceneObjectCommand.js";
export class SceneObjectCommandRotate extends SceneObjectCommand {
    declare rotate: GameTypes.Vector3Position;
    constructor(name: string, time: number, rotate: GameTypes.Vector3Position) {
        super(name, time);
        this.rotate = rotate;
    }
}
