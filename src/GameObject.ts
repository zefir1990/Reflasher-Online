import { GameObjectType } from "./GameObjectType.js"
import { GameQuaternion } from "./GameQuaternion.js"
import { GameVector3D } from "./GameVector3D.js"
import type { GameplayItem } from "./GameplayItem.js"
export class GameObject {
    static readonly defaultHealth = 100
    constructor(
        readonly name: string,
        readonly position: GameVector3D,
        readonly type: GameObjectType = GameObjectType.Hero,
        readonly rotation: GameQuaternion = GameQuaternion.identity(),
        public health: number = GameObject.defaultHealth,
        public gear: GameplayItem | null = null,
        public weapon: GameplayItem | null = null
    ) {}
}
