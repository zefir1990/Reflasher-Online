import { SceneObjectCommandPerformer } from "./sceneObjectCommandPerformer.js";
export class DecorControls extends SceneObjectCommandPerformer {
    declare decorControlsDataSource: any;
    declare command: any;
    constructor(objectName: any, startCommand: any, delegate: any, dataSource: any, decorControlsDataSource: any) {
        super(objectName, delegate, dataSource);
        this.setCommand(startCommand);
        this.decorControlsDataSource = decorControlsDataSource;
    }
    setCommand(command: any) {
        command.reset();
        this.command = command;
    }
    step(delta: any) {
        super.step(delta);
        if (this.command != null) {
            if (this.command.isExpired()) {
                const nextCommandName = this.command.nextCommandName;
                if (nextCommandName != null && nextCommandName != "NONE") {
                    const command = this.decorControlsDataSource.decorControlsDidRequestCommandWithName(this, nextCommandName);
                    this.setCommand(command);
                }
            }
            else {
                this.handleCommand(this.command);
            }
        }
    }
}
