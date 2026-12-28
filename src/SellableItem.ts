import type { GameplayItem } from "./GameplayItem.js";
export class SellableItem {
    public readonly id: string;
    constructor(
        public readonly item: GameplayItem,
        public readonly price: number
    ) {
        this.id = crypto.randomUUID();
    }
}
