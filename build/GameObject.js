import { GameObjectType } from "./GameObjectType.js";
import { GameQuaternion } from "./GameQuaternion.js";
export class GameObject {
    constructor(name, position, type = GameObjectType.Hero, rotation = GameQuaternion.identity()) {
        this.name = name;
        this.position = position;
        this.type = type;
        this.rotation = rotation;
    }
}
