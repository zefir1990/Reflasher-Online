import { localizedStrings } from "./LocalizedStrings.js";
export class Translator {
    declare locale: keyof typeof localizedStrings;
    constructor() {
        this.locale = Translator.detectLocale();
    }
    static detectLocale(): keyof typeof localizedStrings {
        if (typeof navigator === "undefined") {
            return "en";
        }
        const clientLanguages = navigator.languages !== undefined ? navigator.languages : [navigator.language];
        const primaryLanguage = clientLanguages.find((language: string) => typeof language === "string") || "en";
        return primaryLanguage.toLowerCase().startsWith("ru") ? "ru" : "en";
    }
    translatedStringForKey(key: string) {
        if (!(this.locale in localizedStrings)) {
            return `No locale: "${this.locale}" - key: "${key}"`;
        }
        if (!(key in localizedStrings[this.locale])) {
            return `No key: "${key}" - locale: "${this.locale}"`;
        }
        const output = localizedStrings[this.locale][key as keyof typeof localizedStrings.en];
        return output;
    }
}
