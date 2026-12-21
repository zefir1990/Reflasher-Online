import * as THREE from "three";
import { debugPrint, raiseCriticalError } from "./runtime.js";
export class ObjectsPickerController {
    declare raycaster: any;
    declare sceneObjects: any;
    declare renderer: any;
    declare camera: any;
    declare delegate: any;
    constructor(renderer: any, camera: any, delegate: any) {
        this.raycaster = new THREE.Raycaster();
        this.sceneObjects = [];
        this.renderer = renderer;
        this.camera = camera;
        this.delegate = delegate;
        const self = this;
        document.addEventListener("mousedown", (event: any) => {
            self.pick(event);
        });
    }
    addSceneObject(sceneObject: any) {
        this.sceneObjects.push(sceneObject);
        debugPrint(`objectsPickerController addSceneObject: ${sceneObject.name}`);
    }
    removeSceneObject(sceneObject: any) {
        const index = this.sceneObjects.findIndex((a: any) => a == sceneObject);
        if (index == -1) {
            raiseCriticalError("Can't find object to remove in sceneObjects!!!");
            return;
        }
        delete this.sceneObjects[index];
    }
    pick(event: any) {
        const mouse = new THREE.Vector2();
        mouse.set((event.clientX / this.renderer.domElement.clientWidth) * 2 - 1, -(event.clientY / this.renderer.domElement.clientHeight) * 2 + 1);
        this.raycaster.setFromCamera(mouse, this.camera);
        this.sceneObjects.forEach((object: any) => {
            const collisions = this.raycaster.intersectObjects(object.meshes, false);
            if (collisions.length > 0) {
                debugPrint(`collision: ${object.name}`);
                this.delegate.objectsPickerControllerDidPickObject(this, object);
            }
            else {
                debugPrint(`no collision: ${object.name}; meshes count: ${object.meshes.length}`);
            }
        });
    }
}
