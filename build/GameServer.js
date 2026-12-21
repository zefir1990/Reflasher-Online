export class GameServer {
    setDelegate(delegate) {
        this.delegate = new WeakRef(delegate);
    }
}
