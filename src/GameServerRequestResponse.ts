export enum GameServerRequestResponseType {
    OK = "OK",
    Fail = "Fail"
}

export type GameServerRequestResponse =
    | { type: GameServerRequestResponseType.OK }
    | { type: GameServerRequestResponseType.Fail, message: string }
