import { GameplayItemType } from "./GameplayItemType.js";
export class GameplayItem {
    public readonly id: string;
    constructor(
        public readonly title: string,
        public readonly type: GameplayItemType
    ) {
        this.id = crypto.randomUUID();
    }
}
