export abstract class Translation {
    abstract get canvasIsNullError(): string
    abstract get userNameIsEmptyError(): string
    abstract get userNameAlreadyExistsError(): string
    abstract get gameServerConnectionError(): string
    abstract get gameServerRequestError(): string
    abstract get gameServerResponseError(): string
}
