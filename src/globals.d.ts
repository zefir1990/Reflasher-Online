import type { InGameState } from "./inGameState.js";

declare global {
    interface Document {
        global_gameplay_companyLogoLoaded?: boolean;
        __global_arctica_inGameState?: InGameState;
    }
}
