import type { GameMap } from "./GameMap.js"

export abstract class GameServer {
    abstract run(): void
    abstract getMap(mapId: string): GameMap
}
