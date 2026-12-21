export class GameServer {
    constructor() {
        if (new.target === GameServer) {
            throw new TypeError("GameServer is abstract");
        }
    }
    run() {
        throw new Error("GameServer.run must be implemented");
    }
    getMap(mapId) {
        throw new Error("GameServer.getMap must be implemented");
    }
}
