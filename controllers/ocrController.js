export const uploadImageAndExtractText = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image uploaded" });
    }

    const imagePath = req.file.path;

  
    const extractedText = await ocrFromImage(imagePath);

    res.json({
      success: true,
      extractedText,
    });
  } catch (err) {
    console.error("OCR Error:", err);
    res.status(500).json({ success: false, message: "OCR failed", error: err.message });
  }
};




// resize() → OCR engines love bigger, sharper text.

// normalize() → balances uneven lighting/shadows.

// median(1) → reduces noise (tiny black/white dots).

// convolute() → sharpens blurry letters.

// Whitelist (tessedit_char_whitelist) → reduces random garbage characters by only allowing English letters, numbers, and punctuation.



  // === Preprocessing with Jimp ===
  //   const image = await Jimp.read(imagePath);

  //  image
  // .resize(image.bitmap.width * 2, Jimp.AUTO) // Enlarge
  // .grayscale()                              // Grayscale
  // .contrast(0.5)                            // Contrast
  // .normalize()                              // Normalize brightness
  // .blur(1)                                  // Denoise (instead of median)
  // .convolute([                              // Sharpen
  //   [0, -1, 0],
  //   [-1, 5, -1],
  //   [0, -1, 0],
  // ])
  // .threshold({ max: 200 });                 // Binarization

  //   const preprocessedPath = imagePath + "_preprocessed.png";
  //   await image.writeAsync(preprocessedPath);

  //   // === OCR with Tesseract (English only) ===
  //   // const result = await Tesseract.recognize(preprocessedPath, "eng");
  //   const result = await Tesseract.recognize(preprocessedPath, "eng", {
  //     tessedit_char_whitelist: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'?!:;()[]{}-–— ",
  //   });