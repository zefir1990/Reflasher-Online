import { Translation } from "./Translation.js";
export class EnglishTranslation extends Translation {
    get canvasIsNullError() {
        return "Can't start game: canvas is null";
    }
    get userNameIsEmptyError() {
        return "User name must not be empty";
    }
    get userNameAlreadyExistsError() {
        return "User name already exists";
    }
}
