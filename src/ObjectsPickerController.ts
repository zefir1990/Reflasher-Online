import type * as GameTypes from "./GameTypes.js"
import * as THREE from "three"
import { debugPrint, raiseCriticalError } from "./Runtime.js"
export class ObjectsPickerController {
    private declare raycaster: THREE.Raycaster
    private declare sceneObjects: GameTypes.SceneObject[]
    private declare renderer: THREE.WebGLRenderer
    private declare camera: THREE.Camera
    private declare delegate: GameTypes.SceneController
    constructor(renderer: THREE.WebGLRenderer, camera: THREE.Camera, delegate: GameTypes.SceneController) {
        this.raycaster = new THREE.Raycaster()
        this.sceneObjects = []
        this.renderer = renderer
        this.camera = camera
        this.delegate = delegate
        const self = this
        document.addEventListener("mousedown", (event: MouseEvent) => {
            self.pick(event)
        })
    }
    addSceneObject(sceneObject: GameTypes.SceneObject) {
        this.sceneObjects.push(sceneObject)
        debugPrint(`objectsPickerController addSceneObject: ${sceneObject.name}`)
    }
    removeSceneObject(sceneObject: GameTypes.SceneObject) {
        const index = this.sceneObjects.findIndex((a: unknown) => a == sceneObject)
        if (index == -1) {
            raiseCriticalError("Can't find object to remove in sceneObjects!!!")
            return
        }
        delete this.sceneObjects[index]
    }
    pick(event: MouseEvent) {
        const mouse = new THREE.Vector2()
        mouse.set((event.clientX / this.renderer.domElement.clientWidth) * 2 - 1, -(event.clientY / this.renderer.domElement.clientHeight) * 2 + 1)
        this.raycaster.setFromCamera(mouse, this.camera)
        this.sceneObjects.forEach((object: GameTypes.SceneObject) => {
            const collisions = this.raycaster.intersectObjects(object.meshes, false)
            if (collisions.length > 0) {
                debugPrint(`collision: ${object.name}`)
                this.delegate.objectsPickerControllerDidPickObject(this, object)
            }
            else {
                debugPrint(`no collision: ${object.name}; meshes count: ${object.meshes.length}`)
            }
        })
    }
}
