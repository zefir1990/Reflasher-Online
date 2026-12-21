import { GameMap } from "./gameMap.js";
import { GameVector2D } from "./gameVector2D.js";
import { GameMapTileEntity } from "./gameMapTileEntity.js";
import type { MapPosition, TilePosition } from "./gameMap.js";
export class MapController {
    declare map: GameMap;
    constructor() {
        this.map = new GameMap();
    }
    isTeleport(args: TilePosition) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile!.isTeleport();
    }
    isKnownTile(args: TilePosition) {
        const position = args.position;
        return this.map.tileAt({ position: position }) != null;
    }
    isAreaWalkable(args: TilePosition & { halfSize: number }) {
        const { position, halfSize } = args;
        const minimumX = Math.floor(position.x - halfSize + 0.5);
        const maximumX = Math.floor(position.x + halfSize + 0.5);
        const minimumY = Math.floor(position.y - halfSize + 0.5);
        const maximumY = Math.floor(position.y + halfSize + 0.5);
        for (let y = minimumY; y <= maximumY; y++) {
            for (let x = minimumX; x <= maximumX; x++) {
                const tile = this.map.tileAt({ position: new GameVector2D(x, y) });
                if (tile == null || tile.isSolid || tile.isShark()) {
                    return false;
                }
            }
        }
        return true;
    }
    isShark(args: TilePosition) {
        const position = args.position;
        return this.map.tileAt({ position: position })!.entity == GameMapTileEntity.Shark;
    }
    isSolid(args: TilePosition) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile!.isSolid;
    }
    isApple(args: TilePosition) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile!.isApple();
    }
    removeApple(args: { cursor: MapPosition }) {
        this.map.setFloor({ position: args.cursor });
    }
    removeShark(args: { cursor: MapPosition }) {
        this.map.setFloor({ position: args.cursor });
    }
}
