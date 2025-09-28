import express from "express";
import { uploadImageAndExtractText } from "../controllers/ocrController.js";
import multer from "multer";
import { upload } from "../middlewares/multerMiddleware.js";

// Setup multer for file upload


const router = express.Router();

// POST /api/ocr/upload
router.post("/upload", upload.single("image"), uploadImageAndExtractText);

export default router;
