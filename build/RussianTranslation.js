import { Translation } from "./Translation.js";
export class RussianTranslation extends Translation {
    get canvasIsNullError() {
        return "Не удалось запустить игру: canvas отсутствует";
    }
}
