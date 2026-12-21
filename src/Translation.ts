export abstract class Translation {
    abstract get canvasIsNullError(): string
    abstract get userNameIsEmptyError(): string
    abstract get userNameAlreadyExistsError(): string
}
