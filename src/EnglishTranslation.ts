import { Translation } from "./Translation.js"

export class EnglishTranslation extends Translation {
    get canvasIsNullError(): string {
        return "Can't start game: canvas is null"
    }
    get userNameIsEmptyError(): string {
        return "User name must not be empty"
    }
    get userNameAlreadyExistsError(): string {
        return "User name already exists"
    }
    get gameServerConnectionError(): string {
        return "Unable to connect to the game server"
    }
    get gameServerRequestError(): string {
        return "Game server request failed"
    }
    get gameServerResponseError(): string {
        return "Invalid game server response"
    }
}
