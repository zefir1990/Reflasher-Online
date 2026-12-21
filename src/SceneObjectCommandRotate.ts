import type * as GameTypes from "./GameTypes.js";
import { SceneObjectCommand } from "./SceneObjectCommand.js";
export class SceneObjectCommandRotate extends SceneObjectCommand {
    declare rotate: GameTypes.Vector3Position;
    constructor(name: string, time: number, rotate: GameTypes.Vector3Position) {
        super(name, time);
        this.rotate = rotate;
    }
}
