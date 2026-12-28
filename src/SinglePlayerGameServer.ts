import type { HeroUpdate } from "./HeroUpdate.js"
import { GameMap } from "./GameMap.js"
import { GameObject } from "./GameObject.js"
import { GameObjectType } from "./GameObjectType.js"
import { GameServerRequestResponseType } from "./GameServerRequestResponse.js"
import type { GameServerRequestResponse } from "./GameServerRequestResponse.js"
import type { MapBounds } from "./GameMap.js"
import { GameServer } from "./GameServer.js"
import { GameServerDisconnectionReasonType } from "./GameServerDisconnectionReason.js"
import { GameVector2D } from "./GameVector2D.js"
import { GameVector3D } from "./GameVector3D.js"
import { MapGenerator } from "./MapGenerator.js"
import { TestRobotMovement } from "./TestRobotMovement.js"
import type { Translation } from "./Translation.js"

export class SinglePlayerGameServer extends GameServer {
    override readonly generatesMapsLocally = true
    private readonly cachedMaps = new Map<string, GameMap>()
    private readonly gameObjects: GameObject[] = [
        new GameObject("test-game-object", GameVector3D.zero(), GameObjectType.Robot),
        new GameObject("Flypod", new GameVector3D(1, 0, 0), GameObjectType.Flypod),
        new GameObject("Android Center", new GameVector3D(2, 0, 0), GameObjectType.AndroidCenter),
        new GameObject("Shop", new GameVector3D(-2, 0, 0), GameObjectType.Shop),
        new GameObject("ReturnPad", new GameVector3D(2, 0, 0), GameObjectType.ReturnPad)
    ]
    private readonly testRobotMovement = new TestRobotMovement()
    private readonly robotAttackCooldowns = new Map<string, number>()
    private lastRobotStepTime: number | undefined
    private registeredPlayerName = ""
    private currentMapId = "Terra-Central-City"

    constructor(translation: Translation, private readonly initialBounds: MapBounds = {
        minimumX: -4,
        maximumX: 4,
        minimumY: -4,
        maximumY: 4
    }) {
        super(translation)
    }

    connect(): void {
        this.delegate?.deref()?.gameServerConnected(this)
    }

    disconnect(): void {
        this.lastRobotStepTime = undefined
        this.delegate?.deref()?.gameServerDisconnected(this, { type: GameServerDisconnectionReasonType.Requested })
    }

    getGameObjects(): GameObject[] {
        const now = performance.now()
        const elapsedSeconds = this.lastRobotStepTime !== undefined ? (now - this.lastRobotStepTime) / 1000 : 0
        const map = this.cachedMaps.get("Terra-Central-City")
        const robot = this.gameObjects.find(gameObject => gameObject.name === "test-game-object")
        if (map && robot && this.lastRobotStepTime !== undefined) {
            this.testRobotMovement.step(robot, map, elapsedSeconds)
        }
        if (this.currentMapId === "Battleground" && this.lastRobotStepTime !== undefined) {
            this.stepMachine(elapsedSeconds)
        }
        if (this.lastRobotStepTime !== undefined) {
            this.stepRobotAttacks(Math.min(Math.max(elapsedSeconds, 0), 0.1))
        }
        this.lastRobotStepTime = now
        return this.gameObjects.filter(gameObject => {
            switch (gameObject.type) {
                case GameObjectType.Hero:
                case GameObjectType.HeroAndroid:
                    return true
                case GameObjectType.ReturnPad:
                case GameObjectType.Machine:
                    return this.currentMapId === "Battleground"
                default: return this.currentMapId === "Terra-Central-City"
            }
        })
    }

    private stepMachine(elapsedSeconds: number): void {
        const clampedElapsedSeconds = Math.min(Math.max(elapsedSeconds, 0), 0.1)
        const player = this.gameObjects.find(gameObject => gameObject.name === this.registeredPlayerName)
        if (!player) {
            return
        }
        const machineName = this.machineNameForHero(player.name)
        const machine = this.gameObjects.find(gameObject => gameObject.name === machineName)
        if (!machine) {
            return
        }
        const deltaX = player.position.x - machine.position.x
        const deltaZ = player.position.z - machine.position.z
        const distance = Math.hypot(deltaX, deltaZ)
        const stepDistance = Math.min(distance, 0.5 * clampedElapsedSeconds)
        if (distance > 0 && stepDistance > 0) {
            machine.position.x += (deltaX / distance) * stepDistance
            machine.position.z += (deltaZ / distance) * stepDistance
        }
    }

    private stepRobotAttacks(elapsedSeconds: number): void {
        const attackRange = 2.0
        const attackCooldownSeconds = 2.0
        const player = this.gameObjects.find(gameObject => gameObject.name === this.registeredPlayerName)
        if (!player) {
            return
        }
        for (const attacker of this.gameObjects) {
            if (attacker.type !== GameObjectType.Robot && attacker.type !== GameObjectType.Machine) {
                continue
            }
            const attackerMap = attacker.type === GameObjectType.Machine ? "Battleground" : "Terra-Central-City"
            if (attackerMap !== this.currentMapId) {
                continue
            }
            const currentCooldown = Math.max(0, (this.robotAttackCooldowns.get(attacker.name) ?? 0) - elapsedSeconds)
            this.robotAttackCooldowns.set(attacker.name, currentCooldown)
            if (currentCooldown > 0) {
                continue
            }
            const deltaX = player.position.x - attacker.position.x
            const deltaY = player.position.y - attacker.position.y
            const deltaZ = player.position.z - attacker.position.z
            const distanceSquared = deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ
            if (distanceSquared <= attackRange * attackRange) {
                player.health = Math.max(0, player.health - 1)
                this.robotAttackCooldowns.set(attacker.name, attackCooldownSeconds)
                if (player.health < 1) {
                    const androidCenter = this.gameObjects.find(gameObject => gameObject.name === "Android Center")
                    const spawnPosition = androidCenter
                        ? new GameVector3D(androidCenter.position.x, androidCenter.position.y, androidCenter.position.z)
                        : new GameVector3D(2, 0, 0)
                    if (player.type === GameObjectType.HeroAndroid) {
                        player.health = GameObject.defaultHealth
                        player.position.populate(spawnPosition)
                        this.currentMapId = "Terra-Central-City"
                    } else if (player.type === GameObjectType.Hero) {
                        const androidName = `HeroAndroid:${player.name}`
                        if (!this.gameObjects.some(gameObject => gameObject.name === androidName)) {
                            this.gameObjects.push(new GameObject(androidName, spawnPosition, GameObjectType.HeroAndroid))
                        }
                        this.registeredPlayerName = androidName
                        this.currentMapId = "Terra-Central-City"
                    }
                }
            }
        }
    }

    override attack(): void {
        const attackRange = 2.0
        const attacker = this.gameObjects.find(gameObject => gameObject.name === this.registeredPlayerName)
        if (!attacker) {
            return
        }
        for (let index = this.gameObjects.length - 1; index >= 0; index -= 1) {
            const target = this.gameObjects[index]
            if (!target || (target.type !== GameObjectType.Robot && target.type !== GameObjectType.Machine)) {
                continue
            }
            const targetMap = target.type === GameObjectType.Machine ? "Battleground" : "Terra-Central-City"
            if (targetMap !== this.currentMapId) {
                continue
            }
            const deltaX = target.position.x - attacker.position.x
            const deltaY = target.position.y - attacker.position.y
            const deltaZ = target.position.z - attacker.position.z
            const distanceSquared = deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ
            if (distanceSquared <= attackRange * attackRange) {
                target.health = Math.max(0, target.health - 10)
                if (target.health < 1) {
                    this.robotAttackCooldowns.delete(target.name)
                    this.gameObjects.splice(index, 1)
                }
            }
        }
    }

    private machineNameForHero(heroName: string): string {
        return `Machine:${heroName}`
    }

    enterMap(mapId: string): void {
        this.currentMapId = mapId
        const player = this.gameObjects.find(gameObject => gameObject.name === this.registeredPlayerName)
        player?.position.populate(GameVector3D.zero())
        if (!player) {
            return
        }
        const machineName = this.machineNameForHero(player.name)
        const existingIndex = this.gameObjects.findIndex(gameObject => gameObject.name === machineName)
        if (mapId === "Battleground") {
            if (existingIndex === -1) {
                this.gameObjects.push(new GameObject(machineName, new GameVector3D(0, 0, 2), GameObjectType.Machine))
            }
        } else if (existingIndex !== -1) {
            this.gameObjects.splice(existingIndex, 1)
        }
    }

    applyHeroUpdates(entity: HeroUpdate): void {
        const registeredPlayer = this.gameObjects.find(gameObject => gameObject.name === this.registeredPlayerName)
        registeredPlayer?.position.populate(entity.position)
        registeredPlayer?.rotation.populate(entity.rotation)
    }

    registerNewGameUser(name: string): GameServerRequestResponse {
        if (!name) {
            return { type: GameServerRequestResponseType.Fail, message: this.translation.userNameIsEmptyError }
        }
        if (this.gameObjects.some(gameObject => gameObject.name === name)) {
            return { type: GameServerRequestResponseType.Fail, message: this.translation.userNameAlreadyExistsError }
        }
        this.registeredPlayerName = name
        this.gameObjects.push(new GameObject(name, GameVector3D.zero()))
        return { type: GameServerRequestResponseType.OK }
    }

    getMap(mapId: string): GameMap {
        const cachedMap = this.cachedMaps.get(mapId)
        if (cachedMap) {
            return cachedMap
        }
        const map = new GameMap()
        if (mapId === "Battleground") {
            map.setFloor({ position: new GameVector2D(2, 0) })
        }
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
