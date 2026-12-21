import { Translation } from "./Translation.js";
export class RussianTranslation extends Translation {
    get canvasIsNullError() {
        return "Не удалось запустить игру: canvas отсутствует";
    }
    get userNameIsEmptyError() {
        return "Имя пользователя не должно быть пустым";
    }
    get userNameAlreadyExistsError() {
        return "Имя пользователя уже существует";
    }
}
