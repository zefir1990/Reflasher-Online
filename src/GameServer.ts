import type { GameMap } from "./GameMap.js"
import type { GameObject } from "./GameObject.js"
import type { GameServerRequestResponse } from "./GameServerRequestResponse.js"

export abstract class GameServer {
    abstract getMap(mapId: string): GameMap
    abstract getGameObjects(): GameObject[]
    abstract registerNewGameUser(name: string): GameServerRequestResponse
}
