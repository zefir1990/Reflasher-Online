export class GameLoop {
    constructor(context, requestFrame = callback => requestAnimationFrame(callback)) {
        this.context = context;
        this.requestFrame = requestFrame;
        this.lastFrameTime = 0;
        this.frameInterval = 1000 / 60;
        this.onFrame = (timestamp) => {
            if (!this.context.isRunning) {
                return;
            }
            const elapsed = timestamp - this.lastFrameTime;
            if (elapsed > this.frameInterval) {
                this.lastFrameTime = timestamp - (elapsed % this.frameInterval);
                this.context.step();
            }
            this.requestFrame(this.onFrame);
        };
    }
    start() {
        this.requestFrame(this.onFrame);
    }
}
