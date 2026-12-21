import type * as GameTypes from "./gameTypes.js";
export class State {
    declare name: string;
    declare context: GameTypes.Context;
    constructor(name: string, context: GameTypes.Context) {
        this.name = name;
        this.context = context;
    }
}
