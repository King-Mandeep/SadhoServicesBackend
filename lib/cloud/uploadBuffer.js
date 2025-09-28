import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";
// helper: upload buffer to cloudinary
function uploadBufferToCloudinary(buffer, folder = "preprocessed") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}
export default uploadBufferToCloudinary;