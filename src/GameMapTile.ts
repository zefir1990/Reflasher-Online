import { GameMapTileEntity } from "./GameMapTileEntity.js";
export class GameMapTile {
    declare isSolid: boolean;
    declare entity: GameMapTileEntity;
    constructor(args: { isSolid: boolean; item?: GameMapTileEntity }) {
        const { item = GameMapTileEntity.None } = args;
        this.isSolid = args.isSolid;
        this.entity = item;
    }
    isTeleport() {
        return this.entity == GameMapTileEntity.Teleport;
    }
    isApple() {
        return this.entity == GameMapTileEntity.Apple;
    }
    isShark() {
        return this.entity == GameMapTileEntity.Shark;
    }
}
