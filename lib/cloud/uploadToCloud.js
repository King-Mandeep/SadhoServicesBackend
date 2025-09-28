import cloudinary from "../../config/cloudinary.js";
import streamifier from "streamifier";
// upload helper (turns buffer → Cloudinary URL)
function uploadToCloudinary(fileBuffer, folder = "uploads") {
    console.log("till here correct1");
    
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
    console.log("till here correct2");
    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
}
export default uploadToCloudinary;


