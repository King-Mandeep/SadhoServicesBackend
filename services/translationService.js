// import { translate } from "@vitalets/google-translate-api";
// export async function translateTextService(text, targetLang) {
//   const result = await translate(text, { to: targetLang });
//   return result.text;
// }
// services/translationService.js
import { translate } from "@vitalets/google-translate-api";

export async function translateTextService(text, targetLang) {
  try {
    if (!text || !text.trim()) {
      return "";
    }

    const result = await translate(text, { to: targetLang });

    // result has { text, from: { language: { iso: "en" } } }
    return result.text;
  } catch (err) {
    console.error("Translation error:", err.message);

    // Optional: fallback if translation fails
    return "[Translation failed]";
  }
}
