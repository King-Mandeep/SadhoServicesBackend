import express from "express";
import {both} from "../controllers/both.js";
import { upload } from "../middlewares/multerMiddleware.js";
import { authenticateguest } from "../middlewares/dualBaseAuthMiddleware.js";

const router=express.Router();

router.post("/both",authenticateguest, upload.single("image"), both);

export default router;
