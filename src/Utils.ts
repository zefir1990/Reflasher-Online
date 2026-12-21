export class Utils {
    static showHtmlElement(args: { name: string }) {
        const element = document.getElementsByClassName(args.name)[0] as HTMLElement;
        if (element.style.display != "block") {
            element.style.display = "block";
        }
    }
    static hideHtmlElement(args: { name: string }) {
        const element = document.getElementsByClassName(args.name)[0] as HTMLElement;
        if (element.style.display != "none") {
            element.style.display = "none";
        }
    }
    static getCanvas() {
        return document.querySelector("canvas");
    }
    static showHtmlFlexElement(args: { name: string }) {
        const element = document.getElementsByClassName(args.name)[0] as HTMLElement;
        if (element.style.display != "flex") {
            element.style.display = "flex";
        }
    }
    static generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c: string) {
            var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
    static degreesToRadians(angle: number) {
        return angle * Math.PI / 180;
    }
    static randomInt(max: number) {
        return Math.floor(Math.random() * max);
    }
    static randomFloat(max: number) {
        return Math.random() * max;
    }
    static randomBool() {
        const random = Utils.randomInt(100);
        const randomBool = random < 50;
        return randomBool;
    }
    static radiansToAngle(radians: number) {
        return radians * 180 / 3.14;
    }
    static shuffle<Value>(array: Value[]): Value[] {
        let currentIndex = array.length;
        while (currentIndex != 0) {
            const randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [
                array[randomIndex], array[currentIndex]
            ];
        }
        return array;
    }
    static isOperable(value: unknown) {
        if (value == null) {
            return false;
        }
        else if (value == undefined) {
            return false;
        }
        return true;
    }
    static isNumber(value: unknown): value is number {
        return typeof value === "number" && !Number.isNaN(value);
    }
    static numberOrConstant(value: unknown, constant: number): number {
        return this.isNumber(value) ? value : constant;
    }
    static timestamp() {
        return new Date().getTime();
    }
    static getCookieValue(cookieName: string) {
        var name = cookieName + "=";
        var decodedCookie = decodeURIComponent(document.cookie);
        var cookieArray = decodedCookie.split(';');
        for (var i = 0; i < cookieArray.length; i++) {
            var cookie = cookieArray[i].trim();
            if (cookie.indexOf(name) == 0) {
                return cookie.substring(name.length, cookie.length);
            }
        }
        return null;
    }
    static distanceBetweenPositions(positionA: { latitude: number; longitude: number }, positionB: { latitude: number; longitude: number }) {
        const earthRadius = 6371000;
        const lat1 = positionA.latitude;
        const lon1 = positionA.longitude;
        const lat2 = positionB.latitude;
        const lon2 = positionB.longitude;
        const dLat = this.degreesToRadians(lat2 - lat1);
        const dLon = this.degreesToRadians(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.degreesToRadians(lat1)) * Math.cos(this.degreesToRadians(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = earthRadius * c;
        return Math.round(distance);
    }
}
