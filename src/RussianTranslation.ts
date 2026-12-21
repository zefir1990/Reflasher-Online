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
    get gameServerConnectionError(): string {
        return "Не удалось подключиться к игровому серверу"
    }
    get gameServerRequestError(): string {
        return "Запрос к игровому серверу не выполнен"
    }
    get gameServerResponseError(): string {
        return "Некорректный ответ игрового сервера"
    }
}
