export class GameServer {
    constructor(delegate) {
        this.delegate = new WeakRef(delegate);
    }
}
