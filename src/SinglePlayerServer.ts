import { GameMap } from "./GameMap.js"
import type { MapBounds } from "./GameMap.js"
import { GameServer } from "./GameServer.js"
import { GameVector2D } from "./GameVector2D.js"
import { MapGenerator } from "./MapGenerator.js"

export class SinglePlayerServer extends GameServer {
    private readonly cachedMaps = new Map<string, GameMap>()

    constructor(private readonly initialBounds: MapBounds = {
        minimumX: -4,
        maximumX: 4,
        minimumY: -4,
        maximumY: 4
    }) {
        super()
    }

    getMap(mapId: string): GameMap {
        const cachedMap = this.cachedMaps.get(mapId)
        if (cachedMap) {
            return cachedMap
        }
        const map = new GameMap()
        const generator = new MapGenerator(map)
        generator.generateRegion({
            bounds: { minimumX: -1, maximumX: 1, minimumY: -1, maximumY: 1 },
            onlyFloor: true
        })
        generator.generateRegion({ bounds: this.initialBounds, roomFrequency: 400 })
        generator.putTeleportRandomly({ startCursor: new GameVector2D(0, 0) })
        this.cachedMaps.set(mapId, map)
        return map
    }
}
