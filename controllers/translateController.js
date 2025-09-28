import { translateTextService } from "../services/translationService.js";

export const translateText = async (req, res) => {
  try {
    const { text, targetLang } = req.body;

    if (!text || !targetLang) {
      return res.status(400).json({
        success: false,
        message: "Please provide 'text' and 'targetLang'"
      });
    }

   const translatedText = await translateTextService(text, targetLang);

    res.json({ success: true, originalText: text, translatedText, to: targetLang });
  } catch (err) {
    console.error("Translation Error:", err);
    res.status(500).json({
      success: false,
      message: "Translation failed",
      error: err.message
    });
  }
};
