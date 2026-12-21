import type { GameMap } from "./GameMap.js"
import type { GameObject } from "./GameObject.js"
import type { GameServerRequestResponse } from "./GameServerRequestResponse.js"
import type { GameServerDelegate } from "./GameServerDelegate.js"

export abstract class GameServer {
    protected readonly delegate: WeakRef<GameServerDelegate>

    constructor(delegate: GameServerDelegate) {
        this.delegate = new WeakRef(delegate)
    }

    abstract connect(): void
    abstract disconnect(): void
    abstract getMap(mapId: string): GameMap
    abstract getGameObjects(): GameObject[]
    abstract registerNewGameUser(name: string): GameServerRequestResponse
}
