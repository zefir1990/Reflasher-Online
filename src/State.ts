import type * as GameTypes from "./GameTypes.js"
import type { StateName } from "./StateName.js"
export class State {
    declare name: StateName
    protected declare context: GameTypes.Context
    constructor(name: StateName, context: GameTypes.Context) {
        this.name = name
        this.context = context
    }
    initialize(): void {}
}
