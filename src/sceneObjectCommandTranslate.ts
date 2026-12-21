import { SceneObjectCommand } from "./sceneObjectCommand.js";
export class SceneObjectCommandTranslate extends SceneObjectCommand {
    declare translate: any;
    constructor(name: any, time: any, translate: any, nextCommandName: any) {
        super(name, time, nextCommandName);
        this.translate = translate;
    }
}
