import { GameplayItemType } from "./GameplayItemType.js";
export class GameplayItem {
    public readonly id: string;
    constructor(
        public readonly title: string,
        public readonly type: GameplayItemType,
        public readonly effect: number
    ) {
        this.id = crypto.randomUUID();
    }
}
