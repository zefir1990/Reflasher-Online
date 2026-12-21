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
    get gameServerConnectionError() {
        return "Unable to connect to the game server";
    }
    get gameServerRequestError() {
        return "Game server request failed";
    }
    get gameServerResponseError() {
        return "Invalid game server response";
    }
}
