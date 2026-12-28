export class SellableItem {
    constructor(item, price) {
        this.item = item;
        this.price = price;
        this.id = crypto.randomUUID();
    }
}
