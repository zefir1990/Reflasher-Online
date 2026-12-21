export interface GameLoopContext {
    isRunning: boolean
    step(): void
}

export class GameLoop {
    private lastFrameTime = 0
    private readonly frameInterval = 1000 / 60

    constructor(
        private readonly context: GameLoopContext,
        private readonly requestFrame: (callback: FrameRequestCallback) => number = callback => requestAnimationFrame(callback)
    ) {}

    start() {
        this.requestFrame(this.onFrame)
    }

    private readonly onFrame = (timestamp: number) => {
        if (!this.context.isRunning) {
            return
        }
        const elapsed = timestamp - this.lastFrameTime
        if (elapsed > this.frameInterval) {
            this.lastFrameTime = timestamp - (elapsed % this.frameInterval)
            this.context.step()
        }
        this.requestFrame(this.onFrame)
    }
}
