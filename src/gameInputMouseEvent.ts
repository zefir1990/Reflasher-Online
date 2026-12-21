import type * as GameTypes from "./gameTypes.js";
export class GameInputMouseEvent {
    declare name: GameTypes.GameInputMouseEventNames;
    declare value: GameTypes.GameVector2D;
    constructor(args: { name: GameTypes.GameInputMouseEventNames; value: GameTypes.GameVector2D }) {
        this.name = args.name;
        this.value = args.value;
    }
}
