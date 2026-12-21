import { GameMap } from "./GameMap.js"
import { GameMapTile } from "./GameMapTile.js"
import { GameMapTileEntity } from "./GameMapTileEntity.js"
import { GameObject } from "./GameObject.js"
import { GameVector3D } from "./GameVector3D.js"
import { GameServerRequestResponseType } from "./GameServerRequestResponse.js"
import type { GameServerRequestResponse } from "./GameServerRequestResponse.js"

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function decodeGameMap(value: unknown): GameMap | undefined {
    if (!isRecord(value) || !isRecord(value.tiles)) {
        return undefined
    }
    const map = new GameMap()
    for (const [key, tile] of Object.entries(value.tiles)) {
        if (!isRecord(tile) || typeof tile.isSolid !== "boolean" || !isGameMapTileEntity(tile.entity)) {
            return undefined
        }
        map.tiles[key] = new GameMapTile({ isSolid: tile.isSolid, item: tile.entity })
    }
    return map
}

function isGameMapTileEntity(value: unknown): value is GameMapTileEntity {
    return Object.values(GameMapTileEntity).some(entity => entity === value)
}

export function decodeGameObjects(value: unknown): GameObject[] | undefined {
    if (!Array.isArray(value)) {
        return undefined
    }
    const objects: GameObject[] = []
    for (const object of value as unknown[]) {
        if (!isRecord(object) || typeof object.name !== "string" || !isRecord(object.position)) {
            return undefined
        }
        const { x, y, z } = object.position
        if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" ||
            !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
            return undefined
        }
        objects.push(new GameObject(object.name, new GameVector3D(x, y, z)))
    }
    return objects
}

export function decodeRegistration(value: unknown): GameServerRequestResponse | undefined {
    if (!isRecord(value)) {
        return undefined
    }
    if (value.type === GameServerRequestResponseType.OK) {
        return { type: GameServerRequestResponseType.OK }
    }
    if (value.type === GameServerRequestResponseType.Fail && typeof value.message === "string") {
        return { type: GameServerRequestResponseType.Fail, message: value.message }
    }
    return undefined
}
