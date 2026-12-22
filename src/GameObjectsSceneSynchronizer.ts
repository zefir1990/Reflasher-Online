import type { GameObject } from "./GameObject.js"
import type { SceneController } from "./SceneController.js"
import { GameVector3D } from "./GameVector3D.js"

type GameObjectsScene = Pick<SceneController, "hasSceneObjectWithName" | "addModelAt" | "moveObject" | "rotateObjectWithQuaternion" | "removeSceneObjectWithName">

export class GameObjectsSceneSynchronizer {
    static readonly bearModelName = "space.demensdeum.arctica.hero"
    private readonly sceneNames = new Map<string, string>()

    constructor(private readonly scene: GameObjectsScene) {}

    reset(): void {
        this.sceneNames.clear()
    }

    synchronize(gameObjects: GameObject[], playerName: string): void {
        const otherObjects = gameObjects.filter(gameObject => gameObject.name !== playerName)
        const currentNames = new Set(otherObjects.map(gameObject => gameObject.name))
        for (const [name, sceneName] of this.sceneNames) {
            if (!currentNames.has(name)) {
                if (this.scene.hasSceneObjectWithName(sceneName)) {
                    this.scene.removeSceneObjectWithName(sceneName)
                }
                this.sceneNames.delete(name)
            }
        }
        for (const gameObject of otherObjects) {
            const sceneName = this.sceneNames.get(gameObject.name) ?? `gameObject:${gameObject.name}`
            this.sceneNames.set(gameObject.name, sceneName)
            if (this.scene.hasSceneObjectWithName(sceneName)) {
                this.scene.moveObject({ name: sceneName, position: gameObject.position })
            } else {
                this.scene.addModelAt({
                    name: sceneName,
                    modelName: GameObjectsSceneSynchronizer.bearModelName,
                    position: gameObject.position,
                    rotation: GameVector3D.zero(),
                    isMovable: false
                })
            }
            this.scene.rotateObjectWithQuaternion({ name: sceneName, rotation: gameObject.rotation })
        }
    }
}
