import type { GameVector3D } from "./GameVector3D.js"

export class GameObject {
    constructor(readonly name: string, readonly position: GameVector3D) {}
}
