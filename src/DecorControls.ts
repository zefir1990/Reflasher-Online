import type * as GameTypes from "./GameTypes.js"
import { SceneObjectCommandPerformer } from "./SceneObjectCommandPerformer.js"
export class DecorControls extends SceneObjectCommandPerformer {
    private declare decorControlsDataSource: GameTypes.SceneController
    private declare command: GameTypes.SceneObjectCommand
    constructor(objectName: string, startCommand: GameTypes.SceneObjectCommand, delegate: GameTypes.SceneController, dataSource: GameTypes.SceneController, decorControlsDataSource: GameTypes.SceneController) {
        super(objectName, delegate, dataSource)
        this.setCommand(startCommand)
        this.decorControlsDataSource = decorControlsDataSource
    }
    setCommand(command: GameTypes.SceneObjectCommand) {
        command.reset()
        this.command = command
    }
    step(delta: number) {
        super.step(delta)
        if (this.command != null) {
            if (this.command.isExpired()) {
                const nextCommandName = this.command.nextCommandName
                if (nextCommandName != null && nextCommandName != "NONE") {
                    const command = this.decorControlsDataSource.decorControlsDidRequestCommandWithName(this, nextCommandName)
                    this.setCommand(command)
                }
            }
            else {
                this.handleCommand(this.command)
            }
        }
    }
}
