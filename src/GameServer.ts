import type { GameMap } from "./GameMap.js"

export abstract class GameServer {
    abstract getMap(mapId: string): GameMap
}
