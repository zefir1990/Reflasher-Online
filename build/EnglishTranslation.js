import { Translation } from "./Translation.js";
export class EnglishTranslation extends Translation {
    get canvasIsNullError() {
        return "Can't start game: canvas is null";
    }
}
