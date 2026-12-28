import { GameServerRequestMethod } from "./GameServerRequestMethod.js";
import { WebsocketMessageType } from "./WebsocketMessageType.js";
import { GameServer } from "./GameServer.js";
import { GameServerDisconnectionReasonType } from "./GameServerDisconnectionReason.js";
import { decodeGameMap, decodeGameObjects, decodeRegistration, isRecord } from "./GameServerProtocol.js";
export class WebsocketsGameServer extends GameServer {
    constructor(translation, serverUrl, createSocket = url => new WebSocket(url)) {
        super(translation);
        this.serverUrl = serverUrl;
        this.createSocket = createSocket;
        this.pendingRequests = new Map();
        this.cachedMaps = new Map();
        this.gameObjects = [];
        this.nextRequestIdentifier = 0;
    }
    connect() {
        if (this.socket) {
            return;
        }
        try {
            const socket = this.createSocket(this.serverUrl);
            this.socket = socket;
            socket.addEventListener("open", () => {
                if (this.socket === socket) {
                    this.delegate?.deref()?.gameServerConnected(this);
                }
            });
            socket.addEventListener("message", event => {
                if (this.socket === socket) {
                    this.receiveMessage(event.data);
                }
            });
            socket.addEventListener("close", () => {
                this.finishConnection(socket, { type: GameServerDisconnectionReasonType.ConnectionLost });
            });
            socket.addEventListener("error", () => {
                this.finishConnection(socket, {
                    type: GameServerDisconnectionReasonType.Error,
                    message: this.translation.gameServerConnectionError
                });
                socket.close();
            });
        }
        catch {
            this.delegate?.deref()?.gameServerDisconnected(this, {
                type: GameServerDisconnectionReasonType.Error,
                message: this.translation.gameServerConnectionError
            });
        }
    }
    disconnect() {
        const socket = this.socket;
        if (!socket) {
            return;
        }
        this.finishConnection(socket, { type: GameServerDisconnectionReasonType.Requested });
        socket.close();
    }
    getGameObjects() {
        return this.gameObjects;
    }
    async getMap(mapId) {
        const cachedMap = this.cachedMaps.get(mapId);
        if (cachedMap) {
            return cachedMap;
        }
        const result = await this.request(GameServerRequestMethod.GetMap, { mapId });
        const map = decodeGameMap(result);
        if (!map) {
            throw new Error(this.translation.gameServerResponseError);
        }
        this.cachedMaps.set(mapId, map);
        return map;
    }
    async enterMap(mapId) {
        const result = await this.request(GameServerRequestMethod.EnterMap, { mapId });
        if (!isRecord(result) || result.type !== "OK") {
            throw new Error(this.translation.gameServerResponseError);
        }
        this.gameObjects = [];
    }
    async registerNewGameUser(name) {
        const result = await this.request(GameServerRequestMethod.RegisterNewGameUser, { name });
        const registration = decodeRegistration(result);
        if (!registration) {
            throw new Error(this.translation.gameServerResponseError);
        }
        return registration;
    }
    applyHeroUpdates(entity) {
        this.send({ type: WebsocketMessageType.ApplyHeroUpdates, position: entity.position, rotation: entity.rotation });
    }
    attack() {
        this.send({ type: WebsocketMessageType.Attack });
    }
    purchase(item) {
        this.send({ type: WebsocketMessageType.Purchase, item });
    }
    request(method, parameters) {
        const identifier = this.nextRequestIdentifier++;
        return new Promise((resolve, reject) => {
            const timeout = globalThis.setTimeout(() => {
                this.pendingRequests.delete(identifier);
                reject(new Error(this.translation.gameServerRequestError));
            }, 10000);
            this.pendingRequests.set(identifier, { resolve, reject, timeout });
            if (!this.send({ type: WebsocketMessageType.Request, id: identifier, method, parameters })) {
                globalThis.clearTimeout(timeout);
                this.pendingRequests.delete(identifier);
                reject(new Error(this.translation.gameServerRequestError));
            }
        });
    }
    send(message) {
        if (this.socket?.readyState !== WebSocket.OPEN) {
            return false;
        }
        try {
            this.socket.send(JSON.stringify(message));
            return true;
        }
        catch {
            return false;
        }
    }
    receiveMessage(data) {
        if (typeof data !== "string") {
            return;
        }
        let message;
        try {
            message = JSON.parse(data);
        }
        catch {
            return;
        }
        if (!isRecord(message)) {
            return;
        }
        if (message.type === WebsocketMessageType.GameObjects) {
            const objects = decodeGameObjects(message.objects);
            if (objects) {
                this.gameObjects = objects;
            }
            return;
        }
        if ((message.type !== WebsocketMessageType.Response && message.type !== WebsocketMessageType.Error) || typeof message.id !== "number") {
            return;
        }
        const request = this.pendingRequests.get(message.id);
        if (!request) {
            return;
        }
        this.pendingRequests.delete(message.id);
        globalThis.clearTimeout(request.timeout);
        if (message.type === WebsocketMessageType.Error) {
            request.reject(new Error(this.translation.gameServerRequestError));
        }
        else {
            request.resolve(message.result);
        }
    }
    finishConnection(socket, reason) {
        if (this.socket !== socket) {
            return;
        }
        this.socket = undefined;
        for (const request of this.pendingRequests.values()) {
            globalThis.clearTimeout(request.timeout);
            request.reject(new Error(this.translation.gameServerConnectionError));
        }
        this.pendingRequests.clear();
        this.cachedMaps.clear();
        this.gameObjects = [];
        this.delegate?.deref()?.gameServerDisconnected(this, reason);
    }
}
