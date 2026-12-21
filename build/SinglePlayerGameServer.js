import { GameMap } from "./GameMap.js";
import { GameObject } from "./GameObject.js";
import { GameServerRequestResponseType } from "./GameServerRequestResponse.js";
import { GameServer } from "./GameServer.js";
import { GameServerDisconnectionReasonType } from "./GameServerDisconnectionReason.js";
import { GameVector2D } from "./GameVector2D.js";
import { GameVector3D } from "./GameVector3D.js";
import { MapGenerator } from "./MapGenerator.js";
export class SinglePlayerGameServer extends GameServer {
    constructor(translation, initialBounds = {
        minimumX: -4,
        maximumX: 4,
        minimumY: -4,
        maximumY: 4
    }) {
        super(translation);
        this.initialBounds = initialBounds;
        this.cachedMaps = new Map();
        this.gameObjects = [];
    }
    connect() {
        this.delegate?.deref()?.gameServerConnected(this);
    }
    disconnect() {
        this.delegate?.deref()?.gameServerDisconnected(this, { type: GameServerDisconnectionReasonType.Requested });
    }
    getGameObjects() {
        return this.gameObjects;
    }
    registerNewGameUser(name) {
        const normalizedName = name.trim();
        if (!normalizedName) {
            return { type: GameServerRequestResponseType.Fail, message: this.translation.userNameIsEmptyError };
        }
        if (this.gameObjects.some(gameObject => gameObject.name === normalizedName)) {
            return { type: GameServerRequestResponseType.Fail, message: this.translation.userNameAlreadyExistsError };
        }
        this.gameObjects.push(new GameObject(normalizedName, GameVector3D.zero()));
        return { type: GameServerRequestResponseType.OK };
    }
    getMap(mapId) {
        const cachedMap = this.cachedMaps.get(mapId);
        if (cachedMap) {
            return cachedMap;
        }
        const map = new GameMap();
        const generator = new MapGenerator(map);
        generator.generateRegion({
            bounds: { minimumX: -1, maximumX: 1, minimumY: -1, maximumY: 1 },
            onlyFloor: true
        });
        generator.generateRegion({ bounds: this.initialBounds, roomFrequency: 400 });
        generator.putTeleportRandomly({ startCursor: new GameVector2D(0, 0) });
        this.cachedMaps.set(mapId, map);
        return map;
    }
}
