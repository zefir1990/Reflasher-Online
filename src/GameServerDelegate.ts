import type { GameServer } from "./GameServer.js"
import type { GameServerDisconnectionReason } from "./GameServerDisconnectionReason.js"

export interface GameServerDelegate {
    gameServerConnected(sender: GameServer): void
    gameServerDisconnected(sender: GameServer, reason: GameServerDisconnectionReason): void
}
