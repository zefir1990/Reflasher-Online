import { SceneObjectCommand } from "./sceneObjectCommand.js";
export class SceneObjectCommandRotate extends SceneObjectCommand {
    declare rotate: any;
    constructor(name: any, time: any, rotate: any) {
        super(name, time);
        this.rotate = rotate;
    }
}
