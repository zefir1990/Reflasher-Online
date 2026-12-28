export class GameServer {
    constructor(translation) {
        this.translation = translation;
        this.generatesMapsLocally = false;
    }
    setDelegate(delegate) {
        this.delegate = new WeakRef(delegate);
    }
    attack() { }
    purchase(_item) { }
}
