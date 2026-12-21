import type * as GameTypes from "./GameTypes.js"
import { GameInputMouseEvent } from "./GameInputMouseEvent.js"
import { GameVector2D } from "./GameVector2D.js"
import { GameInputMouseEventNames } from "./GameInputMouseEventNames.js"
import { VirtualJoystick } from "./VirtualJoystick.js"
export class InputController {
    private declare isPressed: boolean
    private declare pointerId: number | null
    private declare lastPressTime: number
    private declare lastPressX: number
    private declare lastPressY: number
    private declare lastPressPointerType: string | null
    private declare canvas: HTMLCanvasElement
    private declare delegate: GameTypes.InputDelegate
    private declare joystick: VirtualJoystick
    declare static doublePressMaxDelayMilliseconds: number
    declare static doublePressMaxDistancePixels: number
    constructor(canvas: HTMLCanvasElement, delegate: GameTypes.InputDelegate) {
        this.isPressed = false
        this.pointerId = null
        this.lastPressTime = 0
        this.lastPressX = 0
        this.lastPressY = 0
        this.lastPressPointerType = null
        this.canvas = canvas
        this.delegate = delegate
        this.joystick = new VirtualJoystick(180)
        const inputController = this
        window.addEventListener('pointerdown', (event: PointerEvent) => inputController.onPointerDown(event), true)
        window.addEventListener('pointermove', (event: PointerEvent) => inputController.onPointerMove(event), true)
        window.addEventListener('pointerup', (event: PointerEvent) => inputController.onPointerUp(event), true)
        window.addEventListener('pointercancel', (event: PointerEvent) => inputController.onPointerUp(event), true)
        window.addEventListener('blur', () => inputController.endInput())
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                inputController.endInput()
            }
        })
    }
    onPointerDown(event: PointerEvent) {
        if (this.isPressed) {
            return
        }
        if (event.pointerType == 'mouse' && event.button != 0) {
            return
        }
        if (this.isUserInterfaceTarget(event.target)) {
            return
        }
        this.detectDoublePress(event)
        event.preventDefault()
        this.isPressed = true
        this.pointerId = event.pointerId
        this.joystick.showAt(event.clientX, event.clientY)
    }
    detectDoublePress(event: PointerEvent) {
        const currentTime = Date.now()
        const isSamePointerType = event.pointerType == this.lastPressPointerType
        const isWithinDelay = currentTime - this.lastPressTime <= InputController.doublePressMaxDelayMilliseconds
        const isWithinDistance = Math.hypot(event.clientX - this.lastPressX, event.clientY - this.lastPressY) <= InputController.doublePressMaxDistancePixels
        if (isSamePointerType && isWithinDelay && isWithinDistance) {
            this.lastPressTime = 0
            this.delegate.inputControllerDidRequestFire(this)
            return
        }
        this.lastPressTime = currentTime
        this.lastPressX = event.clientX
        this.lastPressY = event.clientY
        this.lastPressPointerType = event.pointerType
    }
    onPointerMove(event: PointerEvent) {
        if (this.isPressed == false || event.pointerId != this.pointerId) {
            return
        }
        event.preventDefault()
        this.joystick.moveTo(event.clientX, event.clientY)
    }
    onPointerUp(event: PointerEvent) {
        if (this.isPressed == false || event.pointerId != this.pointerId) {
            return
        }
        this.endInput()
    }
    endInput() {
        this.isPressed = false
        this.pointerId = null
        this.joystick.hide()
    }
    isUserInterfaceTarget(target: EventTarget | null) {
        return target instanceof Element && target.closest('img, button, a, input, select, textarea, [onclick]') != null
    }
    step() {
        if (this.isPressed) {
            const mouseEvent = new GameInputMouseEvent({
                name: GameInputMouseEventNames.MouseMove,
                value: new GameVector2D(this.joystick.normalizedX, this.joystick.normalizedY)
            })
            this.delegate.inputControllerDidReceive(this, mouseEvent)
        }
        else {
            const mouseEvent = new GameInputMouseEvent({
                name: GameInputMouseEventNames.MouseUp,
                value: new GameVector2D(0, 0)
            })
            this.delegate.inputControllerDidReceive(this, mouseEvent)
        }
    }
}
InputController.doublePressMaxDelayMilliseconds = 400
InputController.doublePressMaxDistancePixels = 30
