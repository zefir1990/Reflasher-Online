import { GameVector2D } from "./GameVector2D.js"
import type { GameObject } from "./GameObject.js"
import { MapController } from "./MapController.js"
import type { GameMap } from "./GameMap.js"

export class TestRobotMovement {
    private angle = 0
    private direction = 1
    private readonly radius = 0.5
    private readonly angularSpeed = 1.6
    private readonly halfSize = 0.2

    step(robot: GameObject, map: GameMap, elapsedSeconds: number): void {
        const controller = new MapController(map)
        let remainingAngle = this.angularSpeed * Math.min(Math.max(elapsedSeconds, 0), 0.1)
        while (remainingAngle > 0) {
            const angleStep = Math.min(remainingAngle, 0.05)
            const nextAngle = this.angle + angleStep * this.direction
            const position = new GameVector2D(
                this.radius * Math.sin(nextAngle),
                this.radius * (1 - Math.cos(nextAngle))
            )
            if (controller.isAreaWalkable({ position, halfSize: this.halfSize })) {
                robot.position.x = position.x
                robot.position.z = position.y
                this.angle = nextAngle
                remainingAngle -= angleStep
            } else {
                this.direction *= -1
                return
            }
        }
    }
}
