import { GameMap } from "./GameMap.js"
import type { GameObject } from "./GameObject.js"
import { GameServerRequestResponseType } from "./GameServerRequestResponse.js"
import type { GameServerRequestResponse } from "./GameServerRequestResponse.js"
import type { MapBounds } from "./GameMap.js"
import { GameServer } from "./GameServer.js"
import { GameServerDisconnectionReasonType } from "./GameServerDisconnectionReason.js"
import { GameVector2D } from "./GameVector2D.js"
import { MapGenerator } from "./MapGenerator.js"

export class SinglePlayerGameServer extends GameServer {
    private readonly cachedMaps = new Map<string, GameMap>()
    private readonly gameObjects: GameObject[] = []
    private readonly gameUserNames = new Set<string>()

    constructor(private readonly initialBounds: MapBounds = {
        minimumX: -4,
        maximumX: 4,
        minimumY: -4,
        maximumY: 4
    }) {
        super()
    }

    connect(): void {
        this.delegate?.deref()?.gameServerConnected(this)
    }

    disconnect(): void {
        this.delegate?.deref()?.gameServerDisconnected(this, { type: GameServerDisconnectionReasonType.Requested })
    }

    getGameObjects(): GameObject[] {
        return this.gameObjects
    }

    registerNewGameUser(name: string): GameServerRequestResponse {
        const normalizedName = name.trim()
        if (!normalizedName) {
            return { type: GameServerRequestResponseType.Fail, message: "User name must not be empty" }
        }
        if (this.gameUserNames.has(normalizedName)) {
            return { type: GameServerRequestResponseType.Fail, message: "User name already exists" }
        }
        this.gameUserNames.add(normalizedName)
        return { type: GameServerRequestResponseType.OK }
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
