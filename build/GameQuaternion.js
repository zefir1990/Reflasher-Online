export class GameQuaternion {
    constructor(x, y, z, w) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.w = w;
    }
    static identity() {
        return new GameQuaternion(0, 0, 0, 1);
    }
    static fromEuler(rotation) {
        const cosineX = Math.cos(rotation.x / 2);
        const cosineY = Math.cos(rotation.y / 2);
        const cosineZ = Math.cos(rotation.z / 2);
        const sineX = Math.sin(rotation.x / 2);
        const sineY = Math.sin(rotation.y / 2);
        const sineZ = Math.sin(rotation.z / 2);
        return new GameQuaternion(sineX * cosineY * cosineZ + cosineX * sineY * sineZ, cosineX * sineY * cosineZ - sineX * cosineY * sineZ, cosineX * cosineY * sineZ + sineX * sineY * cosineZ, cosineX * cosineY * cosineZ - sineX * sineY * sineZ);
    }
    populate(rotation) {
        this.x = rotation.x;
        this.y = rotation.y;
        this.z = rotation.z;
        this.w = rotation.w;
    }
}
