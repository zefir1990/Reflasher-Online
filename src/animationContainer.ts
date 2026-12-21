import type * as GameTypes from "./gameTypes.js";
import type { AnimationMixer } from "three";
export class AnimationContainer {
    declare sceneObject: GameTypes.SceneObject;
    declare animationName: string;
    declare animationMixer?: AnimationMixer;
    constructor(sceneObject: GameTypes.SceneObject, animationName: string) {
        this.sceneObject = sceneObject;
        this.animationName = animationName;
    }
}
