import { strict as assert } from "node:assert"
import { test } from "node:test"
import { EnglishTranslation } from "../build/EnglishTranslation.js"
import { RussianTranslation } from "../build/RussianTranslation.js"
import { Translation } from "../build/Translation.js"
import { TranslationFactory } from "../build/TranslationFactory.js"

test("the factory selects the first supported client language", () => {
    const translation = TranslationFactory.translationInstanceFromClientLocale(["fr-FR", "ru-RU", "en-US"])
    assert.ok(translation instanceof RussianTranslation)
    assert.ok(translation instanceof Translation)
    assert.ok(translation.canvasIsNullError.length > 0)
    assert.ok(TranslationFactory.translationInstanceFromClientLocale(["en-GB", "ru"]) instanceof EnglishTranslation)
})

test("the factory defaults to English for unsupported or missing languages", () => {
    assert.ok(TranslationFactory.translationInstanceFromClientLocale(["fr"]) instanceof EnglishTranslation)
    assert.ok(TranslationFactory.translationInstanceFromClientLocale([]) instanceof EnglishTranslation)
})
