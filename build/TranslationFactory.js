import { EnglishTranslation } from "./EnglishTranslation.js";
import { RussianTranslation } from "./RussianTranslation.js";
export class TranslationFactory {
    static translationInstanceFromClientLocale(clientLocales = TranslationFactory.clientLocales()) {
        for (const locale of clientLocales) {
            const language = locale.toLowerCase().split("-")[0];
            if (language === "ru") {
                return new RussianTranslation();
            }
            if (language === "en") {
                return new EnglishTranslation();
            }
        }
        return new EnglishTranslation();
    }
    static clientLocales() {
        if (typeof navigator === "undefined") {
            return [];
        }
        return navigator.languages?.length ? navigator.languages : [navigator.language];
    }
}
