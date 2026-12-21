import { Translation } from "./Translation.js"

export class RussianTranslation extends Translation {
    get canvasIsNullError(): string {
        return "Не удалось запустить игру: canvas отсутствует"
    }
    get userNameIsEmptyError(): string {
        return "Имя пользователя не должно быть пустым"
    }
    get userNameAlreadyExistsError(): string {
        return "Имя пользователя уже существует"
    }
}
