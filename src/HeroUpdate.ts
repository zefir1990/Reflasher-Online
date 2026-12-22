import { GameQuaternion } from "./GameQuaternion.js"
import { GameVector3D } from "./GameVector3D.js"

export class HeroUpdate {
    constructor(readonly position: GameVector3D, readonly rotation: GameQuaternion) {}
}
