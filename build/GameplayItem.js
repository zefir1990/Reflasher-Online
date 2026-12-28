export class GameplayItem {
    constructor(title, type, effect) {
        this.title = title;
        this.type = type;
        this.effect = effect;
        this.id = crypto.randomUUID();
    }
}
