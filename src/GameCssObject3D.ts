import type * as GameTypes from "./GameTypes.js";
import * as THREE from "three";
import { GameVector3 } from "./GameVector3.js";
export class GameCssObject3D extends THREE.Object3D {
    declare isTop: boolean;
    declare stickToCamera: boolean;
    declare originalRotation: GameTypes.Vector3Position;
    declare originalPosition: GameTypes.Vector3Position;
    constructor() {
        super();
        this.isTop = true;
        this.stickToCamera = true;
        this.originalRotation = GameVector3.zero();
        this.originalPosition = GameVector3.zero();
    }
}
