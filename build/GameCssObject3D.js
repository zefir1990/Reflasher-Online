import * as THREE from "three";
import { GameVector3D } from "./GameVector3D.js";
export class GameCssObject3D extends THREE.Object3D {
    constructor() {
        super();
        this.isTop = true;
        this.stickToCamera = true;
        this.originalRotation = GameVector3D.zero();
        this.originalPosition = GameVector3D.zero();
    }
}
