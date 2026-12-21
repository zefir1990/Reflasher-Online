import type { InGameState } from "./InGameState.js"

declare global {
    interface Document {
        global_gameplay_companyLogoLoaded?: boolean
        __global_reflasherOnline_inGameState?: InGameState
    }
}
