import type { GameMap } from "./GameMap.js"
import type { GameObject } from "./GameObject.js"
import type { GameplayItem } from "./GameplayItem.js"
import type { HeroUpdate } from "./HeroUpdate.js"
import type { GameServerRequestResponse } from "./GameServerRequestResponse.js"
import type { GameServerDelegate } from "./GameServerDelegate.js"
import type { Translation } from "./Translation.js"

export abstract class GameServer {
    protected delegate?: WeakRef<GameServerDelegate>
    readonly generatesMapsLocally: boolean = false

    constructor(protected readonly translation: Translation) {}

    setDelegate(delegate: GameServerDelegate): void {
        this.delegate = new WeakRef(delegate)
    }

    abstract connect(): void
    abstract disconnect(): void
    abstract getMap(mapId: string): GameMap | Promise<GameMap>
    abstract enterMap(mapId: string): void | Promise<void>
    abstract getGameObjects(): GameObject[]
    abstract applyHeroUpdates(entity: HeroUpdate): void
    attack(): void {}
    purchase(_item: GameplayItem): void {}
    abstract registerNewGameUser(name: string): GameServerRequestResponse | Promise<GameServerRequestResponse>
}
