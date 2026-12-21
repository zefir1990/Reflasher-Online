import { EnglishTranslation } from "./EnglishTranslation.js"
import { RussianTranslation } from "./RussianTranslation.js"
import type { Translation } from "./Translation.js"

export class TranslationFactory {
    static translationInstanceFromClientLocale(clientLocales: readonly string[] = TranslationFactory.clientLocales()): Translation {
        for (const locale of clientLocales) {
            const language = locale.toLowerCase().split("-")[0]
            if (language === "ru") {
                return new RussianTranslation()
            }
            if (language === "en") {
                return new EnglishTranslation()
            }
        }
        return new EnglishTranslation()
    }

    private static clientLocales(): readonly string[] {
        if (typeof navigator === "undefined") {
            return []
        }
        return navigator.languages?.length ? navigator.languages : [navigator.language]
    }
}
