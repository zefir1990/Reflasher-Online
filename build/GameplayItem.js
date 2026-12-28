export class GameplayItem {
    constructor(title, type) {
        this.title = title;
        this.type = type;
        this.id = crypto.randomUUID();
    }
}
