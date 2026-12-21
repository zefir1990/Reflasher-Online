import { Translation } from "./Translation.js"

export class RussianTranslation extends Translation {
    get canvasIsNullError(): string {
        return "Не удалось запустить игру: canvas отсутствует"
    }
}
