export enum GameServerDisconnectionReasonType {
    Requested = "Requested",
    ConnectionLost = "ConnectionLost",
    Error = "Error"
}

export type GameServerDisconnectionReason =
    | { type: GameServerDisconnectionReasonType.Requested }
    | { type: GameServerDisconnectionReasonType.ConnectionLost }
    | { type: GameServerDisconnectionReasonType.Error, message: string }
