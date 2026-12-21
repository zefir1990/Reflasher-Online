export class SceneObjectCommand {
    declare name: string;
    declare time: number;
    declare originalTime: number;
    declare nextCommandName: string;
    constructor(name: string, time: number, nextCommandName?: string) {
        this.name = name;
        this.time = time;
        this.originalTime = time;
        if (nextCommandName != null) {
            this.nextCommandName = nextCommandName;
        }
    }
    reset() {
        this.time = this.originalTime;
    }
    step() {
        this.time -= 1;
    }
    isExpired() {
        return this.time < 1;
    }
}
