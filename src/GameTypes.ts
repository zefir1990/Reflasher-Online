import type { Context } from "./Context.js"
import type { GameServer } from "./GameServer.js"
import type { StateName } from "./StateName.js"
import type { DecorControls } from "./DecorControls.js"
import type { GameInputMouseEvent } from "./GameInputMouseEvent.js"
import type { Vector3Position } from "./GameVector3D.js"
import type { InputController } from "./InputController.js"
import type { SceneController } from "./SceneController.js"

export type { Context } from "./Context.js"
export type { DecorControls } from "./DecorControls.js"
export type { GameInputMouseEvent } from "./GameInputMouseEvent.js"
export type { GameInputMouseEventNames } from "./GameInputMouseEventNames.js"
export type { GameMap, MapBounds, MapPosition } from "./GameMap.js"
export type { GameSettings } from "./GameSettings.js"
export type { GameCssObject3D } from "./GameCssObject3D.js"
export type { SimplePhysicsControllerBody } from "./SimplePhysicsControllerBody.js"
export type { CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js"
export type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js"
export type { GameVector2D } from "./GameVector2D.js"
export type { GameVector3D, Vector3Position } from "./GameVector3D.js"
export type { InputController } from "./InputController.js"
export type { PhysicsControllerCollision } from "./PhysicsControllerCollision.js"
export type { PhysicsControllerCollisionDirection } from "./PhysicsControllerCollisionDirection.js"
export type { SceneController } from "./SceneController.js"
export type { SceneObject } from "./SceneObject.js"
export type { SceneObjectCommand } from "./SceneObjectCommand.js"
export type { SceneObjectCommandRotate } from "./SceneObjectCommandRotate.js"
export type { SceneObjectCommandTeleport } from "./SceneObjectCommandTeleport.js"
export type { SceneObjectCommandTranslate } from "./SceneObjectCommandTranslate.js"
export type { SimplePhysicsController } from "./SimplePhysicsController.js"
export type { AnimationContainer } from "./AnimationContainer.js"

export interface InputDelegate {
    inputControllerDidRequestFire(controller: InputController): void
    inputControllerDidReceive(controller: InputController, event: GameInputMouseEvent): void
}

export interface SceneDelegate {
    sceneControllerDidPickSceneObjectWithName(controller: SceneController, name: string): void
}

export interface GameState {
    name: StateName
    initialize(gameServer: GameServer): void
    step(): void
}

export interface ModelOptions {
    name: string
    modelName: string
    position: Vector3Position
    rotation: Vector3Position
    isMovable: boolean
    controls?: DecorControls | null
    boxSize?: number
    successCallback?: () => void
    color?: number
    transparent?: boolean
    opacity?: number
}

export interface CssPlaneOptions {
    name: string
    div: HTMLElement
    position: Vector3Position
    rotation: Vector3Position
    scale: Vector3Position
    planeSize: { width: number, height: number }
    shadows: { receiveShadow: boolean, castShadow: boolean }
    display: { isTop: boolean, stickToCamera: boolean }
}

export interface SphereOptions {
    name: string
    radius: number
    color: number
    position: Vector3Position
    isMovable: boolean
}

export interface DialogOptions {
    text: string
    okCallback: () => void
}

export interface ConfirmOptions extends DialogOptions {
    cancelCallback: () => void
}

export interface PromptOptions {
    text: string
    value: string
    okCallback: (value: string) => void
    cancelCallback: () => void
}
