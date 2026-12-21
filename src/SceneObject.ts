import { Utils } from "./Utils.js";
import type { AnimationClip, Mesh, Object3D } from "three";
import type { DecorControls } from "./DecorControls.js";
class Texture {
    declare name: string;
    constructor(name: string) {
        this.name = name;
    }
}
class Model {
    declare name: string;
    constructor(name: string) {
        this.name = name;
    }
}
export class SceneObject {
    declare animations: AnimationClip[];
    declare meshes: Mesh[];
    declare uuid: string;
    declare name: string;
    declare type: string;
    declare texture: Texture;
    declare model: Model;
    declare threeObject: Object3D;
    declare isMovable: boolean;
    declare controls?: DecorControls;
    declare changeDate: number;
    constructor(name: string, type: string, texture: string, model: string, threeObject: Object3D, isMovable: boolean, controls: DecorControls | null, changeDate: number) {
        this.animations = [];
        this.meshes = [];
        this.uuid = Utils.generateUUID();
        this.name = name;
        this.type = type;
        this.texture = new Texture(texture);
        this.model = new Model(model);
        this.threeObject = threeObject;
        this.isMovable = isMovable;
        if (controls != null) {
            this.controls = controls;
        }
        this.changeDate = changeDate;
    }
    serialize() {
        var controlsName = "NONE";
        var controlsStartCommand = "NONE";
        const output = {
            "name": this.name,
            "type": this.type,
            "texture": this.texture,
            "model": this.model,
            "position": {
                "x": this.threeObject.position.x,
                "y": this.threeObject.position.y,
                "z": this.threeObject.position.z
            },
            "rotation": {
                "x": this.threeObject.rotation.x,
                "y": this.threeObject.rotation.y,
                "z": this.threeObject.rotation.z
            },
            "isMovable": this.isMovable,
            "controls": {
                "name": controlsName,
                "startCommand": controlsStartCommand
            },
            "changeDate": this.changeDate
        };
        return output;
    }
}
