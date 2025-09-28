import express from "express";
import { guestDeleteHistorySingle, guestDetails, guestHistory } from "../controllers/guestHistory.js";
import { authenticateguest } from "../middlewares/dualBaseAuthMiddleware.js";
 
const router=express.Router();

router.get("/history",authenticateguest,guestHistory);
router.get("/detail",authenticateguest,guestDetails);
router.delete("/deleteImage",authenticateguest,guestDeleteHistorySingle);
export default router;