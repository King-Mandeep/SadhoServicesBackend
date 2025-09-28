// import Jimp from "jimp";
// import Tesseract from "tesseract.js";
// import cleanOCRText from "../services/cleanOcrText.js";

// export async function ocrFromImage(imagePath) {
//   const image = await Jimp.read(imagePath);

//   image
//     .resize(image.bitmap.width * 2, Jimp.AUTO)
//     .grayscale()
//     .contrast(0.5)
//     .normalize()
//     .blur(1)
//     .convolute([
//       [0, -1, 0],
//       [-1, 5, -1],
//       [0, -1, 0],
//     ])
//     .threshold({ max: 200 });

//   const preprocessedPath = imagePath + "_preprocessed.png";
//   await image.writeAsync(preprocessedPath);
//    const result = await Tesseract.recognize(preprocessedPath, "eng", {
//     tessedit_char_whitelist:
//       "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'?!:;()[]{}-–— ",
//   });

//   return cleanOCRText(result.data.text);
// }

import Jimp from "jimp";
import Tesseract from "tesseract.js";
import cleanOCRText from "../services/cleanOcrText.js";
import axios from "axios";
import uploadBufferToCloudinary from "../lib/cloud/uploadBuffer.js";



export async function ocrFromImageUrl(imageUrl, savePreprocessed = false) {
  // 1️⃣ Download image from Cloudinary URL
  const response = await axios.get(imageUrl, { responseType: "arraybuffer" });
  let image = await Jimp.read(Buffer.from(response.data));

  // 2️⃣ Preprocess with Jimp
  image
    .resize(image.bitmap.width * 2, Jimp.AUTO)
    .grayscale()
    .contrast(0.5)
    .normalize()
    .blur(1)
    .convolute([
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ])
    .threshold({ max: 200 });

  const preprocessedBuffer = await image.getBufferAsync(Jimp.MIME_PNG);

  // 3️⃣ Optionally upload preprocessed image to Cloudinary
  let preprocessedUrl = null;
  if (savePreprocessed) {
    preprocessedUrl = await uploadBufferToCloudinary(preprocessedBuffer);
  }

  // 4️⃣ Run OCR on preprocessed buffer
  const result = await Tesseract.recognize(preprocessedBuffer, "eng", {
    tessedit_char_whitelist:
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'?!:;()[]{}-–— ",
  });

  // 5️⃣ Return results
  return {
    text: cleanOCRText(result.data.text),
    preprocessedUrl,
  };
}
