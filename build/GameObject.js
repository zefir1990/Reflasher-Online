import { GameQuaternion } from "./GameQuaternion.js";
export class GameObject {
    constructor(name, position, rotation = GameQuaternion.identity()) {
        this.name = name;
        this.position = position;
        this.rotation = rotation;
    }
}
