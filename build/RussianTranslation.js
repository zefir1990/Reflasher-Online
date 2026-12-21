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
    get gameServerConnectionError() {
        return "Не удалось подключиться к игровому серверу";
    }
    get gameServerRequestError() {
        return "Запрос к игровому серверу не выполнен";
    }
    get gameServerResponseError() {
        return "Некорректный ответ игрового сервера";
    }
}
