import { GameMapTile } from "./gameMapTile.js";
import { GameMapTileEntity } from "./gameMapTileEntity.js";
export interface MapPosition {
    x: number;
    y: number;
}
export interface TilePosition {
    position: MapPosition;
}
export interface MapBounds {
    minimumX: number;
    maximumX: number;
    minimumY: number;
    maximumY: number;
}
export class GameMap {
    declare tiles: Record<string, GameMapTile | undefined>;
    constructor() {
        this.tiles = {};
    }
    setTeleport(args: TilePosition) {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = new GameMapTile({
            isSolid: false,
            item: GameMapTileEntity.Teleport
        });
    }
    tileAt(args: TilePosition): GameMapTile | undefined {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        return this.tiles[key];
    }
    setShark(args: TilePosition) {
        const tile = new GameMapTile({
            isSolid: false,
            item: GameMapTileEntity.Shark
        });
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = tile;
    }
    setApple(args: TilePosition) {
        const tile = new GameMapTile({
            isSolid: false,
            item: GameMapTileEntity.Apple
        });
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = tile;
    }
    setFloor(args: TilePosition) {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = this.floorTile();
    }
    setWall(args: TilePosition) {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = this.wallTile();
    }
    floorTile() {
        const tile = new GameMapTile({
            isSolid: false
        });
        return tile;
    }
    wallTile() {
        const tile = new GameMapTile({
            isSolid: true
        });
        return tile;
    }
}
