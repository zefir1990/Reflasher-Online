import type * as GameTypes from "./gameTypes.js";
export class PhysicsControllerCollision {
    declare alice: GameTypes.SceneObject;
    declare bob: GameTypes.SceneObject;
    declare distance: number;
    declare direction: GameTypes.PhysicsControllerCollisionDirection;
    constructor(alice: GameTypes.SceneObject, bob: GameTypes.SceneObject, distance: number, direction: GameTypes.PhysicsControllerCollisionDirection) {
        this.alice = alice;
        this.bob = bob;
        this.distance = distance;
        this.direction = direction;
    }
}
;
