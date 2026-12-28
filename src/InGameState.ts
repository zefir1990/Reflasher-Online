import type * as GameTypes from "./GameTypes.js"
import type * as THREE from "three"
import { debugPrint } from "./Runtime.js"
import { Names } from "./Names.js"
import { HeroUpdate } from "./HeroUpdate.js"
import { GameQuaternion } from "./GameQuaternion.js"
import { GameVector3D } from "./GameVector3D.js"
import { Utils } from "./Utils.js"
import { InputController } from "./InputController.js"
import { GameInputMouseEvent } from "./GameInputMouseEvent.js"
import { GameInputMouseEventNames } from "./GameInputMouseEventNames.js"
import { MapController } from "./MapController.js"
import { MapGenerator } from "./MapGenerator.js"
import { MapAdapter } from "./MapAdapter.js"
import { GameVector2D } from "./GameVector2D.js"
import { GameMapTileEntity } from "./GameMapTileEntity.js"
import { Paths } from "./Paths.js"
import { GameCover } from "./GameCover.js"
import type { GameServer } from "./GameServer.js"
import type { GameServerDelegate } from "./GameServerDelegate.js"
import type { GameServerDisconnectionReason } from "./GameServerDisconnectionReason.js"
import { GameServerDisconnectionReasonType } from "./GameServerDisconnectionReason.js"
import { MainMenuState } from "./MainMenuState.js"
import type { GameServerRequestResponse } from "./GameServerRequestResponse.js"
import type { GameMap } from "./GameMap.js"
import type { GameObject } from "./GameObject.js"
import { StateName } from "./StateName.js"
import { GameServerRequestResponseType } from "./GameServerRequestResponse.js"
import { GameObjectsSceneSynchronizer } from "./GameObjectsSceneSynchronizer.js"
import { GameObjectType } from "./GameObjectType.js"
import { GameplaySceneButton } from "./GameplaySceneButton.js"
import { GameplayMenu } from "./GameplayMenu.js"
import { GameplayMenuButton } from "./GameplayMenuButton.js"
import { GameplayItem } from "./GameplayItem.js"
import { GameplayItemType } from "./GameplayItemType.js"
import { SellableItem } from "./SellableItem.js"
export class InGameState implements GameServerDelegate {
    private declare projectileRotation: THREE.Euler | GameTypes.GameVector3D
    private declare projectileDistance: number
    private declare isMoveAnimationPlaying: boolean
    private declare mapController: MapController
    private declare previousHeroPosition: GameVector2D
    private declare previousVisionBounds: GameTypes.MapBounds | null
    private declare heroHeading: number
    private declare levelCount: number
    private declare lastLevel: number
    private declare health: number
    private gear: GameplayItem | null = null
    private weapon: GameplayItem | null = null
    private money = 0
    declare name: StateName
    declare context: GameTypes.Context
    private declare canvas: HTMLCanvasElement
    private declare inputController: InputController
    private declare mapAdapter: MapAdapter
    private declare gameCover: GameCover
    private declare projectile: string | null
    private declare hud: HTMLDivElement | undefined
    private declare mapGenerator: MapGenerator
    private declare currentPlayerGameObjectName: string
    private isLoading = false
    private hasEnded = false
    private gameObject: GameObject[] = []
    private readonly gameObjectsLabels: Record<string, string> = Object.create(null)
    private readonly gameObjectsLabelTexts: Record<string, string> = Object.create(null)
    private readonly gameObjectsScene: GameObjectsSceneSynchronizer
    private currentMapId = "Terra-Central-City"
    private readonly androidCenterButton: GameplaySceneButton
    private readonly androidCenterMenu: GameplayMenu
    private readonly shopButton: GameplaySceneButton
    private shopMenu?: GameplayMenu
    private readonly shopItems: SellableItem[] = [
        new SellableItem(new GameplayItem("Laser Sword", GameplayItemType.Weapon, 20), 100),
        new SellableItem(new GameplayItem("Metal Gear", GameplayItemType.Gear, 2), 200)
    ]
    private readonly mapTravelButton: GameplaySceneButton
    private mapTravelMenu?: GameplayMenu
    declare static maximumHealth: number
    declare static appleStartHeight: number
    declare static snowballRadius: number
    declare static snowballHeight: number
    declare static snowballMaximumDistance: number
    declare static snowballSharkRemoveProbability: number
    declare static heroCollisionHalfSize: number
    declare static heroMaximumSpeed: number
    declare static heroMaximumTurnPerStep: number
    declare static initialHeroHeading: number
    declare static lightHeight: number
    declare static maximumLightOffset: number
    declare static lightOffsetStep: number
    declare static lightClearance: number
    declare static gameCoverVisibleMilliseconds: number
    private static readonly gameObjectLabelHeight = 1.2
    private static readonly gameplayButtonHeightOffset = 0.55
    constructor(name: StateName, canvas: HTMLCanvasElement, context: GameTypes.Context, private readonly gameServer: GameServer) {
        this.projectileRotation = GameVector3D.zero()
        this.projectileDistance = 0
        this.isMoveAnimationPlaying = false
        this.mapController = new MapController()
        this.previousHeroPosition = new GameVector2D(0, 0)
        this.previousVisionBounds = null
        this.heroHeading = InGameState.initialHeroHeading
        this.levelCount = 1
        this.lastLevel = 100
        this.health = InGameState.maximumHealth
        this.currentPlayerGameObjectName = ""
        this.name = name
        this.context = context
        this.gameObjectsScene = new GameObjectsSceneSynchronizer(context.sceneController)
        this.androidCenterMenu = new GameplayMenu(context.sceneController, [
            new GameplayMenuButton("Cancel", () => {})
        ])
        this.androidCenterButton = new GameplaySceneButton(context.sceneController, "Android Center", () => {
            this.androidCenterMenu.show()
        })
        this.shopButton = new GameplaySceneButton(context.sceneController, "Shop", () => {
            this.showShopMenu()
        })
        this.mapTravelButton = new GameplaySceneButton(context.sceneController, "Flypad", () => {
            this.showMapTravelMenu()
        })
        this.canvas = canvas
        this.inputController = new InputController(this.canvas, this)
        this.mapAdapter = new MapAdapter(context)
        this.gameCover = new GameCover(InGameState.gameCoverVisibleMilliseconds)
        this.addFireButton()        
        this.addHud()        
    }
    initialize(): void {
        this.isLoading = true
        this.gameServer.setDelegate(this)
        this.gameServer.connect()
    }
    gameServerConnected(sender: GameServer): void {
        if (sender === this.gameServer) {
            void this.startGame()
        }
    }
    gameServerDisconnected(sender: GameServer, reason: GameServerDisconnectionReason): void {
        if (sender !== this.gameServer || this.hasEnded) {
            return
        }
        this.hasEnded = true
        this.removeGameplayButtons()
        const message = reason.type === GameServerDisconnectionReasonType.Error
            ? reason.message
            : reason.type === GameServerDisconnectionReasonType.ConnectionLost
                ? this.context.translation.gameServerConnectionError
                : undefined
        this.gameCover.hide()
        this.context.transitionTo(new MainMenuState(StateName.MainMenu, this.context, message))
    }
    private async startGame(): Promise<void> {
        this.isLoading = true
        const playerName = `Player-${Utils.generateUUID()}`
        let registration: GameServerRequestResponse
        try {
            registration = await this.gameServer.registerNewGameUser(playerName)
        } catch (error) {
            this.endGame(error instanceof Error ? error.message : this.context.translation.gameServerRequestError)
            return
        }
        if (this.hasEnded) {
            return
        }
        if (registration.type === GameServerRequestResponseType.Fail) {
            this.endGame(registration.message)
            return
        }
        this.currentPlayerGameObjectName = playerName
        document.__global_reflasherOnline_inGameState = this
        this.gameCover.show()
        debugPrint("InGameState initialized")
        debugPrint(this.context)
        debugPrint(this.canvas)
        debugPrint(this.inputController)
        this.context.sceneController.addLight()
        await this.initializeLevel()
    }
    private endGame(message: string): void {
        if (this.hasEnded) {
            return
        }
        this.hasEnded = true
        this.removeGameplayButtons()
        this.gameServer.disconnect()
        this.gameCover.hide()
        this.context.transitionTo(new MainMenuState(StateName.MainMenu, this.context, message))
    }
    fireProjectile() {
        if (this.projectile) {
            return
        }
        if (this.health > 0) {
            this.gameServer.attack()
            this.launchProjectile("apple")
            return
        }
        this.launchProjectile("snowball")
    }
    launchProjectile(name: string) {
        this.projectile = name
        this.projectileDistance = 0
        const startPosition = this.context.sceneController.sceneObjectPosition(Names.Hero).clone()
        startPosition.y += name == "snowball" ? InGameState.snowballHeight : InGameState.appleStartHeight
        this.context.sceneController.moveObject({
            name: name,
            position: startPosition
        })
        this.projectileRotation = this.context.sceneController.sceneObjectRotation(Names.Hero).clone()
        this.projectileRotation.y += Utils.degreesToRadians(180)
        this.moveProjectile()
    }
    moveProjectile() {
        if (!this.projectile) {
            return
        }
        const projectile = this.projectile
        const isSnowball = projectile == "snowball"
        debugPrint(this.projectileRotation)
        const diffX = Math.sin(this.projectileRotation.y)
        const diffY = Math.cos(this.projectileRotation.y)
        const ratio = 0.06
        const position = this.context.sceneController.sceneObjectPosition(projectile).clone()
        position.x += diffX * ratio
        position.z += diffY * ratio
        if (isSnowball) {
            this.projectileDistance += ratio
        }
        else {
            position.y -= 0.01
        }
        this.context.sceneController.moveObject({
            name: projectile,
            position: position
        })
        if (isSnowball && this.projectileDistance >= InGameState.snowballMaximumDistance) {
            this.hideProjectile()
            return
        }
        if (!isSnowball && position.y <= -0.7) {
            this.hideProjectile()
            return
        }
        const checkPositionX = Math.floor(position.x + 0.5)
        const checkPositionY = Math.floor(position.z + 0.5)
        const checkPosition = new GameVector2D(checkPositionX, checkPositionY)
        if (!this.mapController.isKnownTile({ position: checkPosition }) ||
            this.mapController.isSolid({ position: checkPosition })) {
            this.hideProjectile()
        }
        else if (this.mapController.isShark({ position: checkPosition })) {
            if (!isSnowball || Utils.randomFloat(1) < InGameState.snowballSharkRemoveProbability) {
                this.mapController.removeShark({ cursor: checkPosition })
                this.mapAdapter.removeShark({ cursor: checkPosition })
            }
            this.hideProjectile()
        }
    }
    hideProjectile() {
        const projectile = this.projectile
        this.projectile = null
        this.projectileDistance = 0
        if (projectile == null) {
            return
        }
        const position = this.context.sceneController.sceneObjectPosition(projectile)
        position.y = -2
        this.context.sceneController.moveObject({
            name: projectile,
            position: position
        })
    }
    addHud() {
        this.hud = document.createElement('div')
        const hud = this.hud
        hud.innerHTML = `test`
        hud.style.color = "white"
        hud.style.backgroundColor = 'rgba(128, 128, 128, 0.5)'
        hud.style.fontSize = "53px"
        hud.style.padding = "16px"
        this.context.sceneController.addCssPlaneObject({
            name: "hud",
            div: hud,
            planeSize: {
                width: 2,
                height: 2
            },
            position: new GameVector3D(-2, 5, -8),
            rotation: GameVector3D.zero(),
            scale: new GameVector3D(0.01, 0.01, 0.01),
            shadows: {
                receiveShadow: false,
                castShadow: false
            },
            display: {
                isTop: true,
                stickToCamera: true
            }
        })
    }
    updateHud() {
        if (!this.hud) {
            return
        }
        const heroObject = this.gameObject.find(gameObject => gameObject.name === this.currentPlayerGameObjectName)
        if (heroObject) {
            this.health = heroObject.health
            if (heroObject.gear !== null) {
                this.gear = heroObject.gear
            }
            if (heroObject.weapon !== null) {
                this.weapon = heroObject.weapon
            }
            if (heroObject.health < 1 && heroObject.type === GameObjectType.Hero) {
                const androidName = `HeroAndroid:${heroObject.name}`
                const androidObject = this.gameObject.find(gameObject => gameObject.name === androidName && gameObject.type === GameObjectType.HeroAndroid)
                if (androidObject) {
                    this.currentPlayerGameObjectName = androidObject.name
                    this.health = androidObject.health
                    if (androidObject.gear !== null) {
                        this.gear = androidObject.gear
                    }
                    if (androidObject.weapon !== null) {
                        this.weapon = androidObject.weapon
                    }
                    this.currentMapId = "Terra-Central-City"
                    if (!this.isLoading && !this.hasEnded) {
                        void this.initializeLevel("Terra-Central-City")
                    }
                }
            }
        }
        this.hud.innerHTML = `${this.currentMapId}<br>Health: ${this.health}/${InGameState.maximumHealth}<br>Money: ${this.money}<br>Gear: ${this.gear?.title ?? "None"}<br>Weapon: ${this.weapon?.title ?? "None"}`
    }
    addFireButton() {
        const projectileButton = document.createElement('div')
        projectileButton.innerHTML = `<img onclick='document.__global_reflasherOnline_inGameState.fireProjectile()' src='${Paths.assetsDirectory}/space.demensdeum.arctica.attack.button.texture.png'/>`
        projectileButton.style.color = "clear"
        projectileButton.style.backgroundColor = 'rgba(128, 128, 128, 0.0)'
        this.context.sceneController.addCssPlaneObject({
            name: "fireButton",
            div: projectileButton,
            planeSize: {
                width: 2,
                height: 2
            },
            position: new GameVector3D(-3, -6, -10),
            rotation: GameVector3D.zero(),
            scale: new GameVector3D(0.01, 0.01, 0.01),
            shadows: {
                receiveShadow: false,
                castShadow: false
            },
            display: {
                isTop: true,
                stickToCamera: true
            }
        })
    }
    async initializeLevel(mapId = this.levelCount === 1 ? "Terra-Central-City" : `Level${this.levelCount}`): Promise<void> {
        this.currentMapId = mapId
        this.isLoading = true
        this.removeGameplayButtons()
        let map: GameMap
        try {
            map = await this.gameServer.getMap(mapId)
            await this.gameServer.enterMap(mapId)
        } catch (error) {
            this.endGame(error instanceof Error ? error.message : this.context.translation.gameServerRequestError)
            return
        }
        if (this.hasEnded) {
            return
        }
        if (this.projectile) {
            this.hideProjectile()
        }
        this.context.sceneController.removeAllSceneObjectsExceptCamera()
        this.gameObjectsScene.reset()
        this.mapController = new MapController(map)
        this.mapAdapter = new MapAdapter(this.context)
        this.mapGenerator = new MapGenerator(this.mapController.map)
        this.context.sceneController.switchSkyboxIfNeeded({
            name: "space.demensdeum.arctic.black",
            environmentOnly: false
        })
        const startHeroPosition = new GameVector3D(0, 0, 0)
        this.gameServer.applyHeroUpdates(new HeroUpdate(startHeroPosition, GameQuaternion.identity()))
        this.context.sceneController.addModelAt({
            name: Names.Hero,
            modelName: GameObjectsSceneSynchronizer.bearModelName,
            position: startHeroPosition,
            rotation: new GameVector3D(0, 0, 0),
            isMovable: true,
        })
        this.moveCamera()
        debugPrint(this.previousHeroPosition)
        this.previousHeroPosition = startHeroPosition
        const bounds = this.context.sceneController.visibleTileBounds()
        if (this.gameServer.generatesMapsLocally) {
            this.mapGenerator.generateRegion({ bounds, onlyFloor: true })
        }
        this.previousVisionBounds = bounds
        this.adaptMap(bounds)
        this.heroHeading = InGameState.initialHeroHeading
        this.preCacheApple()
        this.preCacheSnowball()
        this.isLoading = false
    }
    preCacheApple() {
        this.context.sceneController.addModelAt({
            name: "apple",
            modelName: "space.demensdeum.arctica.apple",
            position: GameVector3D.zeroBut({ y: -2 }),
            rotation: GameVector3D.zero(),
            isMovable: true
        })
    }
    preCacheSnowball() {
        this.context.sceneController.addSphereAt({
            name: "snowball",
            radius: InGameState.snowballRadius,
            color: 0xffffff,
            isMovable: true,
            position: GameVector3D.zeroBut({ y: -2 })
        })
    }
    moveLight() {
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero)
        const heroRotation = this.context.sceneController.sceneObjectRotation(Names.Hero).clone()
        heroRotation.y += Utils.degreesToRadians(180)
        const directionX = Math.sin(heroRotation.y)
        const directionZ = Math.cos(heroRotation.y)
        const offset = this.lightOffset({
            origin: heroPosition,
            directionX: directionX,
            directionZ: directionZ
        })
        const lightPosition = new GameVector3D(heroPosition.x + directionX * offset, heroPosition.y + InGameState.lightHeight, heroPosition.z + directionZ * offset)
        this.context.sceneController.moveLight({ position: lightPosition })
    }
    lightOffset(args: { origin: GameTypes.Vector3Position, directionX: number, directionZ: number }) {
        const { origin, directionX, directionZ } = args
        const stepCount = Math.floor(InGameState.maximumLightOffset / InGameState.lightOffsetStep)
        let safeOffset = 0
        for (let stepIndex = 1; stepIndex <= stepCount; stepIndex += 1) {
            const offset = stepIndex * InGameState.lightOffsetStep
            const x = origin.x + directionX * offset
            const z = origin.z + directionZ * offset
            if (!this.isLightPositionClear({ x, z })) {
                return Math.max(0, safeOffset - InGameState.lightClearance)
            }
            safeOffset = offset
        }
        return safeOffset
    }
    isLightPositionClear(args: { x: number, z: number }) {
        const tileX = Math.floor(args.x + 0.5)
        const tileY = Math.floor(args.z + 0.5)
        const tile = this.mapController.map.tileAt({ position: new GameVector2D(tileX, tileY) })
        return tile != null && !tile.isSolid && tile.entity == GameMapTileEntity.None
    }
    moveCamera() {
        const debugCamera = false
        const cameraY = debugCamera ? 8 : 2
        const cameraZ = debugCamera ? 8 : 1
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero)
        const cameraPosition = new GameVector3D(heroPosition.x, heroPosition.y + cameraY, heroPosition.z + cameraZ)
        this.context.sceneController.moveAndRotateObject({
            name: Names.Camera,
            position: cameraPosition,
            rotation: new GameVector3D(Utils.degreesToRadians(-65), 0, 0)
        })
    }
    updateGameCover() {
        if (!this.gameCover.shouldHide()) {
            return
        }
        this.gameCover.hide()
    }
    private updateGameplayButtons(): void {
        const androidCenter = this.gameObject.find(gameObject => gameObject.type === GameObjectType.AndroidCenter)
        if (androidCenter) {
            this.androidCenterButton.showAt(new GameVector3D(
                androidCenter.position.x,
                androidCenter.position.y + InGameState.gameplayButtonHeightOffset,
                androidCenter.position.z
            ))
        } else {
            this.androidCenterButton.remove()
        }
        const shopObject = this.gameObject.find(gameObject => gameObject.type === GameObjectType.Shop)
        if (shopObject) {
            this.shopButton.showAt(new GameVector3D(
                shopObject.position.x,
                shopObject.position.y + InGameState.gameplayButtonHeightOffset,
                shopObject.position.z
            ))
        } else {
            this.shopButton.remove()
        }
        const mapTravelObject = this.gameObject.find(
            gameObject => gameObject.type === GameObjectType.Flypod || gameObject.type === GameObjectType.ReturnPad
        )
        if (mapTravelObject) {
            this.mapTravelButton.showAt(new GameVector3D(
                mapTravelObject.position.x,
                mapTravelObject.position.y + InGameState.gameplayButtonHeightOffset,
                mapTravelObject.position.z
            ))
        } else {
            this.mapTravelButton.remove()
        }
    }
    private showMapTravelMenu(): void {
        this.mapTravelMenu?.remove()
        const menuButtons: GameplayMenuButton[] = []
        if (this.currentMapId !== "Battleground") {
            menuButtons.push(new GameplayMenuButton("Battleground", () => {
                if (!this.isLoading && !this.hasEnded) {
                    void this.initializeLevel("Battleground")
                }
            }))
        }
        if (this.currentMapId !== "Terra-Central-City") {
            menuButtons.push(new GameplayMenuButton("Terra Central City", () => {
                if (!this.isLoading && !this.hasEnded) {
                    void this.initializeLevel("Terra-Central-City")
                }
            }))
        }
        menuButtons.push(new GameplayMenuButton("Cancel", () => {}))
        this.mapTravelMenu = new GameplayMenu(this.context.sceneController, menuButtons)
        this.mapTravelMenu.show()
    }
    private showShopMenu(): void {
        const menuButtons = this.shopItems.map(sellableItem => {
            const effectLabel = sellableItem.item.type === GameplayItemType.Weapon ? "damage" : "defence"
            const title = `${sellableItem.item.title} (${effectLabel} ${sellableItem.item.effect}) - ${sellableItem.price}`
            return new GameplayMenuButton(title, () => {
                this.purchaseShopItem(sellableItem)
            })
        })
        menuButtons.push(new GameplayMenuButton("Cancel", () => {}))
        this.shopMenu?.remove()
        this.shopMenu = new GameplayMenu(this.context.sceneController, menuButtons)
        this.shopMenu.show()
    }
    private purchaseShopItem(sellableItem: SellableItem): void {
        const activePlayerObject = this.gameObject.find(gameObject => gameObject.name === this.currentPlayerGameObjectName)
        if (sellableItem.item.type === GameplayItemType.Weapon) {
            this.weapon = sellableItem.item
            if (activePlayerObject) {
                activePlayerObject.weapon = sellableItem.item
            }
        } else if (sellableItem.item.type === GameplayItemType.Gear) {
            this.gear = sellableItem.item
            if (activePlayerObject) {
                activePlayerObject.gear = sellableItem.item
            }
        }
        this.money -= sellableItem.price
        this.gameServer.purchase(sellableItem.item)
        this.updateHud()
    }
    private removeGameplayButtons(): void {
        this.androidCenterButton.remove()
        this.androidCenterMenu.remove()
        this.shopButton.remove()
        this.shopMenu?.remove()
        this.mapTravelButton.remove()
        this.mapTravelMenu?.remove()
    }
    step() {
        if (this.isLoading) {
            return
        }
        this.gameObject = this.gameServer.getGameObjects()
        this.gameObjectsScene.synchronize(this.gameObject, this.currentPlayerGameObjectName)
        this.updateGameplayButtons()
        this.updateGameCover()
        this.moveProjectile()
        this.moveLight()
        this.moveCamera()
        this.updateVisibleRegion()
        this.updateHud()
        this.inputController.step()
        this.updateGameObjectsLabels()
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero)
        const heroPositionX = Math.floor(heroPosition.x)
        const heroPositionY = Math.floor(heroPosition.z)
        debugPrint(`${heroPosition.x}-${heroPosition.y}`)
        const previousHeroX = Math.floor(this.previousHeroPosition.x)
        const previousHeroY = Math.floor(this.previousHeroPosition.y)
        if (heroPositionX != previousHeroX ||
            heroPositionY != previousHeroY) {
            this.previousHeroPosition = new GameVector2D(heroPositionX, heroPositionY)
            if (this.checkTeleportEnter()) {
                return
            }
            this.takeAppleIfNeeded()
        }
    }
    private updateGameObjectsLabels(): void {
        const sceneController = this.context.sceneController
        const labeledObjects = this.gameObject.filter(gameObject =>
            gameObject.type !== GameObjectType.Flypod && gameObject.type !== GameObjectType.ReturnPad && gameObject.type !== GameObjectType.AndroidCenter)
        const currentNames = new Set(labeledObjects.map(gameObject => gameObject.name))
        for (const [name, labelName] of Object.entries(this.gameObjectsLabels)) {
            if (!currentNames.has(name)) {
                sceneController.removeTextBillboard(labelName)
                delete this.gameObjectsLabels[name]
                delete this.gameObjectsLabelTexts[name]
            }
        }
        for (const gameObject of labeledObjects) {
            const labelName = this.gameObjectsLabels[gameObject.name] ?? `gameObjectLabel:${gameObject.name}`
            const labelText = gameObject.type === GameObjectType.Robot || gameObject.type === GameObjectType.Machine
                ? `${gameObject.name} (${gameObject.health})`
                : gameObject.name
            this.gameObjectsLabels[gameObject.name] = labelName
            if (this.gameObjectsLabelTexts[gameObject.name] !== labelText && sceneController.hasSceneObjectWithName(labelName)) {
                sceneController.removeTextBillboard(labelName)
            }
            if (!sceneController.hasSceneObjectWithName(labelName)) {
                sceneController.addTextBillboard(labelName, labelText)
                this.gameObjectsLabelTexts[gameObject.name] = labelText
            }
            const objectPosition = gameObject.name === this.currentPlayerGameObjectName
                ? sceneController.sceneObjectPosition(Names.Hero)
                : gameObject.position
            const position = new GameVector3D(objectPosition.x, InGameState.gameObjectLabelHeight, objectPosition.z)
            sceneController.updateSceneObjectBillboard(labelName, position)
        }
    }
    takeAppleIfNeeded() {
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero)
        {
            const x = Math.floor(heroPosition.x + 0.5)
            const y = Math.floor(heroPosition.z + 0.5)
            if (this.mapController.isApple({ position: new GameVector2D(x, y) })) {
                this.health = Math.min(InGameState.maximumHealth, this.health + 1)
                this.mapController.removeApple({ cursor: new GameVector2D(x, y) })
                this.mapAdapter.removeApple({ cursor: new GameVector2D(x, y) })
                return
            }
        }
    }
    checkTeleportEnter() {
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero)
        const x = Math.floor(heroPosition.x + 0.5)
        const y = Math.floor(heroPosition.z + 0.5)
        if (this.mapController.isTeleport({ position: new GameVector2D(x, y) })) {
            this.levelCount += 1
            if (this.levelCount > this.lastLevel) {
                this.levelCount = 1
                this.health = InGameState.maximumHealth
            }
            this.initializeLevel()
            return true
        }
        return false
    }
    updateVisibleRegion() {
        const bounds = this.context.sceneController.visibleTileBounds()
        if (this.visionBoundsEqual(bounds, this.previousVisionBounds)) {
            return
        }
        this.previousVisionBounds = bounds
        if (this.gameServer.generatesMapsLocally) {
            this.mapGenerator.generateRegion({
                bounds,
                onlyFloor: false,
                overwrite: false,
                roomFrequency: 400
            })
        }
        this.adaptMap(bounds)
    }
    visionBoundsEqual(firstBounds: GameTypes.MapBounds | null, secondBounds: GameTypes.MapBounds | null) {
        if (firstBounds == null || secondBounds == null) {
            return false
        }
        return firstBounds.minimumX == secondBounds.minimumX &&
            firstBounds.maximumX == secondBounds.maximumX &&
            firstBounds.minimumY == secondBounds.minimumY &&
            firstBounds.maximumY == secondBounds.maximumY
    }
    adaptMap(bounds = this.context.sceneController.visibleTileBounds()) {
        this.mapAdapter.adaptRegion({
            bounds,
            map: this.mapController.map
        })
    }
    inputControllerDidRequestFire(_: unknown) {
        if (this.isLoading) {
            return
        }
        this.fireProjectile()
    }
    inputControllerDidReceive(_: unknown, inputEvent: GameTypes.GameInputMouseEvent) {
        if (this.isLoading) {
            return
        }
        if (inputEvent instanceof GameInputMouseEvent) {
            const inputDiffX = inputEvent.value.x
            const inputDiffY = inputEvent.value.y
            if (inputEvent.name == GameInputMouseEventNames.MouseMove) {
                this.moveHero({
                    directionX: inputDiffX,
                    directionY: inputDiffY
                })
            }
            else if (inputEvent.name == GameInputMouseEventNames.MouseUp) {
                this.isMoveAnimationPlaying = false
            }
        }
    }
    moveHero(args: { directionX: number, directionY: number }) {
        const joystickMagnitude = Math.min(1, Math.hypot(args.directionX, args.directionY))
        if (joystickMagnitude > 0) {
            this.turnHero({
                directionX: args.directionX,
                directionY: args.directionY,
                magnitude: joystickMagnitude
            })
            this.applyHeroRotation()
        }
        const stepLength = InGameState.heroMaximumSpeed * joystickMagnitude
        const diffX = Math.sin(this.heroHeading) * stepLength
        const diffY = Math.cos(this.heroHeading) * stepLength
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero).clone()
        const targetPosition = heroPosition.clone()
        const horizontalPosition = targetPosition.clone()
        horizontalPosition.x += diffX
        if (this.canOccupyPosition(horizontalPosition)) {
            targetPosition.x = horizontalPosition.x
        }
        const verticalPosition = targetPosition.clone()
        verticalPosition.z += diffY
        if (this.canOccupyPosition(verticalPosition)) {
            targetPosition.z = verticalPosition.z
        }
        const movedX = targetPosition.x - heroPosition.x
        const movedZ = targetPosition.z - heroPosition.z
        if (movedX != 0 || movedZ != 0) {
            if (this.isMoveAnimationPlaying == false) {
            }
            this.context.sceneController.moveObject({
                name: Names.Hero,
                position: targetPosition
            })
        }
        if (joystickMagnitude > 0) {
            this.gameServer.applyHeroUpdates(new HeroUpdate(
                new GameVector3D(targetPosition.x, targetPosition.y, targetPosition.z),
                GameQuaternion.fromEuler({ x: 0, y: Math.PI + this.heroHeading, z: 0 })
            ))
        }
    }
    turnHero(args: { directionX: number, directionY: number, magnitude: number }) {
        const targetHeading = Math.atan2(args.directionX, args.directionY)
        const headingDifference = this.normalizedAngle(targetHeading - this.heroHeading)
        const maximumTurn = InGameState.heroMaximumTurnPerStep * args.magnitude
        const turn = Math.max(-maximumTurn, Math.min(maximumTurn, headingDifference))
        this.heroHeading = this.normalizedAngle(this.heroHeading + turn)
    }
    normalizedAngle(radians: number) {
        return Math.atan2(Math.sin(radians), Math.cos(radians))
    }
    applyHeroRotation() {
        this.context.sceneController.rotateObject({
            name: Names.Hero,
            rotation: new GameVector3D(0, Utils.degreesToRadians(180) + this.heroHeading, 0)
        })
    }
    canOccupyPosition(position: GameTypes.Vector3Position) {
        return this.mapController.isAreaWalkable({
            position: new GameVector2D(position.x, position.z),
            halfSize: InGameState.heroCollisionHalfSize
        })
    }
}
InGameState.maximumHealth = 100
InGameState.appleStartHeight = -0.3
InGameState.snowballRadius = 0.15
InGameState.snowballHeight = 0.25
InGameState.snowballMaximumDistance = 4
InGameState.snowballSharkRemoveProbability = 0.25
InGameState.heroCollisionHalfSize = 0.2
InGameState.heroMaximumSpeed = 0.02
InGameState.heroMaximumTurnPerStep = Utils.degreesToRadians(4)
InGameState.initialHeroHeading = Math.PI
InGameState.lightHeight = 1.1
InGameState.maximumLightOffset = 0.5
InGameState.lightOffsetStep = 0.01
InGameState.lightClearance = 0.05
InGameState.gameCoverVisibleMilliseconds = 5000
