// import { saveLinkFirst, saveLinkSecond } from "../services/imageLinksSavings.js";
// import {ocrFromImage} from "../services/ocrService.js";
// import {translateTextService} from "../services/translationService.js";

// export const both=async(req,res)=>{
//     try{
//       // console.log("hitted");
// if(!req.file){
//     return res.status(400).json({success:false,message:"No image uploaded"});
// }



// const { targetLang } = req.body;
// console.log(targetLang);

//     if (!targetLang) {
//       return res.status(400).json({ success: false, message: "Please provide 'targetLang'" });
//     }

//     const guestId=req.guest.id;
//     const url=req.file.path;
//  const recordId = await saveLinkFirst({ guestId, url, targetLang });
// // console.log(recordId);



//       const extractedText = await ocrFromImage(req.file.path);
//       console.log(extractedText);
      
//     const translatedText = await translateTextService(extractedText, targetLang);
// console.log(translatedText);

//      await saveLinkSecond({extractedText,translatedText,recordId});



//     res.json({
//       success: true,
//       extractedText,
//       translatedText,
//       to: targetLang,
//     });
//     }
//     catch(err){
//       console.log(err);
      
//          res.status(500).json({ success: false, message: "OCR + Translation failed", error: err.message });
//     }
// }


// export const bothOnlyCloudinary=async(req,res)=>{
//   try{

//   }
//   catch(err){

//   }
// }

import { saveLinkFirst, saveLinkSecond } from "../services/imageLinksSavings.js";
import { ocrFromImageUrl } from "../services/ocrService.js"; // updated version working with URL
import { translateTextService } from "../services/translationService.js";
import uploadToCloudinary from "../lib/cloud/uploadToCloud.js"; 



export const both = async (req, res) => {
  // console.log("hitted here both");
  
  try {
    // 1️⃣ Validate
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image uploaded" });
    }

    const { targetLang } = req.body;
    if (!targetLang) {
      return res.status(400).json({ success: false, message: "Please provide 'targetLang'" });
    }

    const guestId = req.guest.id;

    // 2️⃣ Upload original image to Cloudinary
    const originalUrl = await uploadToCloudinary(req.file.buffer, "originals");
console.log(originalUrl);

    // 3️⃣ Save initial record (DB has guestId, original image URL, targetLang)
    const recordId = await saveLinkFirst({ guestId, url: originalUrl, targetLang });

    // 4️⃣ Run OCR from Cloudinary URL (returns { text, preprocessedUrl })
    const { text: extractedText, preprocessedUrl } = await ocrFromImageUrl(originalUrl, true);

    // 5️⃣ Translate
    const translatedText = await translateTextService(extractedText, targetLang);

    // 6️⃣ Save results in DB (extracted, translated, record reference)
    await saveLinkSecond({ extractedText, translatedText, recordId });

    // 7️⃣ Respond
    res.json({
      success: true,
      originalUrl,
      preprocessedUrl, // optional
      extractedText,
      translatedText,
      to: targetLang,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "OCR + Translation failed",
      error: err.message,
    });
  }
};
