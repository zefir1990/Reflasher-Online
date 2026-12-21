export class Utils {
    static showHtmlElement(args: any) {
        const element = document.getElementsByClassName(args.name)[0] as HTMLElement;
        if (element.style.display != "block") {
            element.style.display = "block";
        }
    }
    static hideHtmlElement(args: any) {
        const element = document.getElementsByClassName(args.name)[0] as HTMLElement;
        if (element.style.display != "none") {
            element.style.display = "none";
        }
    }
    static getCanvas() {
        var _a;
        return (_a = document.querySelector("canvas")) !== null && _a !== void 0 ? _a : null;
    }
    static showHtmlFlexElement(args: any) {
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
    static degreesToRadians(angle: any) {
        return angle * Math.PI / 180;
    }
    static randomInt(max: any) {
        return Math.floor(Math.random() * max);
    }
    static randomFloat(max: any) {
        return Math.random() * max;
    }
    static randomBool() {
        const random = Utils.randomInt(100);
        const randomBool = random < 50;
        return randomBool;
    }
    static radiansToAngle(radians: any) {
        return radians * 180 / 3.14;
    }
    static shuffle(array: any) {
        let currentIndex = array.length, randomIndex;
        while (currentIndex != 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [
                array[randomIndex], array[currentIndex]
            ];
        }
        return array;
    }
    static isOperable(value: any) {
        if (value == null) {
            return false;
        }
        else if (value == undefined) {
            return false;
        }
        return true;
    }
    static isNumber(value: any) {
        if (this.isOperable(value) == false) {
            return false;
        }
        else {
            return isNaN(value) == false;
        }
    }
    static numberOrConstant(value: any, constant: any) {
        return this.isNumber(value) ? value : constant;
    }
    static timestamp() {
        return new Date().getTime();
    }
    static getCookieValue(cookieName: any) {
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
    static distanceBetweenPositions(positionA: any, positionB: any) {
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
