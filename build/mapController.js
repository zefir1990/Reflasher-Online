import { GameMap } from "./gameMap.js";
import { GameVector2D } from "./gameVector2D.js";
import { GameMapTileEntity } from "./gameMapTileEntity.js";
export class MapController {
    constructor() {
        this.map = new GameMap();
    }
    isTeleport(args) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile.isTeleport();
    }
    isKnownTile(args) {
        const position = args.position;
        return this.map.tileAt({ position: position }) != null;
    }
    isAreaWalkable(args) {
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
    isShark(args) {
        const position = args.position;
        return this.map.tileAt({ position: position }).entity == GameMapTileEntity.Shark;
    }
    isSolid(args) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile.isSolid;
    }
    isApple(args) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile.isApple();
    }
    removeApple(args) {
        this.map.setFloor({ position: args.cursor });
    }
    removeShark(args) {
        this.map.setFloor({ position: args.cursor });
    }
}
