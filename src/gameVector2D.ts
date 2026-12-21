export class GameVector2D {
    declare x: number;
    declare y: number;
    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }
    clone() {
        return new GameVector2D(this.x, this.y);
    }
}
