import type * as GameTypes from "./gameTypes.js";
import { SceneObjectCommand } from "./sceneObjectCommand.js";
export class SceneObjectCommandTeleport extends SceneObjectCommand {
    declare position: GameTypes.Vector3Position;
    declare rotation: GameTypes.Vector3Position;
    constructor(name: string, time: number, position: GameTypes.Vector3Position, rotation: GameTypes.Vector3Position, nextCommand: string | undefined) {
        super(name, time, nextCommand);
        this.position = position;
        this.rotation = rotation;
    }
}
