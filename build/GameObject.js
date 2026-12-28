import { GameObjectType } from "./GameObjectType.js";
import { GameQuaternion } from "./GameQuaternion.js";
export class GameObject {
    static { this.defaultHealth = 100; }
    constructor(name, position, type = GameObjectType.Hero, rotation = GameQuaternion.identity(), health = GameObject.defaultHealth, gear = null, weapon = null) {
        this.name = name;
        this.position = position;
        this.type = type;
        this.rotation = rotation;
        this.health = health;
        this.gear = gear;
        this.weapon = weapon;
    }
}
