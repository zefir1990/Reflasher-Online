import { SceneObjectCommand } from "./sceneObjectCommand.js";
export class SceneObjectCommandTeleport extends SceneObjectCommand {
    declare position: any;
    declare rotation: any;
    constructor(name: any, time: any, position: any, rotation: any, nextCommand: any) {
        super(name, time, nextCommand);
        this.position = position;
        this.rotation = rotation;
    }
}
