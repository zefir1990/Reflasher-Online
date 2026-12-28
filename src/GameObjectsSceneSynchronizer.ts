import type { GameObject } from "./GameObject.js"
import { GameObjectType } from "./GameObjectType.js"
import type { SceneController } from "./SceneController.js"
import { GameVector3D } from "./GameVector3D.js"

type GameObjectsScene = Pick<SceneController, "hasSceneObjectWithName" | "addModelAt" | "moveObject" | "rotateObjectWithQuaternion" | "removeSceneObjectWithName">

export class GameObjectsSceneSynchronizer {
    static readonly bearModelName = "space.demensdeum.arctica.hero"
    static readonly robotModelName = "site.zefir.reflasher.online.robot"
    static readonly flypodModelName = "space.demensdeum.arctica.enemy"
    private readonly sceneNames = new Map<string, { name: string, type: GameObjectType }>()

    constructor(private readonly scene: GameObjectsScene) {}

    reset(): void {
        this.sceneNames.clear()
    }

    synchronize(gameObjects: GameObject[], playerName: string): void {
        const otherObjects = gameObjects.filter(gameObject => gameObject.name !== playerName)
        const currentNames = new Set(otherObjects.map(gameObject => gameObject.name))
        for (const [name, sceneObject] of this.sceneNames) {
            if (!currentNames.has(name)) {
                if (this.scene.hasSceneObjectWithName(sceneObject.name)) {
                    this.scene.removeSceneObjectWithName(sceneObject.name)
                }
                this.sceneNames.delete(name)
            }
        }
        for (const gameObject of otherObjects) {
            const existing = this.sceneNames.get(gameObject.name)
            const sceneName = existing?.name ?? `gameObject:${gameObject.name}`
            if (existing && existing.type !== gameObject.type && this.scene.hasSceneObjectWithName(sceneName)) {
                this.scene.removeSceneObjectWithName(sceneName)
            }
            this.sceneNames.set(gameObject.name, { name: sceneName, type: gameObject.type })
            if (this.scene.hasSceneObjectWithName(sceneName)) {
                this.scene.moveObject({ name: sceneName, position: gameObject.position })
            } else {
                this.scene.addModelAt({
                    name: sceneName,
                    modelName: GameObjectsSceneSynchronizer.modelName(gameObject.type),
                    position: gameObject.position,
                    rotation: GameVector3D.zero(),
                    isMovable: false
                })
            }
            this.scene.rotateObjectWithQuaternion({ name: sceneName, rotation: gameObject.rotation })
        }
    }

    private static modelName(type: GameObjectType): string {
        switch (type) {
            case GameObjectType.Hero: return this.bearModelName
            case GameObjectType.Robot: return this.robotModelName
            case GameObjectType.Flypod: return this.flypodModelName
            case GameObjectType.ReturnPad: return this.flypodModelName
            case GameObjectType.Machine: return this.robotModelName
            case GameObjectType.AndroidCenter: return this.robotModelName
            case GameObjectType.HeroAndroid: return this.bearModelName
            case GameObjectType.Shop: return this.robotModelName
        }
    }
}
