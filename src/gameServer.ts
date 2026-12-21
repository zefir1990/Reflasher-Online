export abstract class GameServer {
    constructor() {
        if (new.target === GameServer) {
            throw new TypeError("GameServer is abstract");
        }
    }
    run(): void {
        throw new Error("GameServer.run must be implemented");
    }
    getMap(mapId: string): unknown {
        throw new Error("GameServer.getMap must be implemented");
    }
}
