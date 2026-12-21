export class GameServer {
    constructor(translation) {
        this.translation = translation;
    }
    setDelegate(delegate) {
        this.delegate = new WeakRef(delegate);
    }
}
