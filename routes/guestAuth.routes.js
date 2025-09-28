import express from "express";
import { getGoogleLoginCallback, getGoogleLoginPage, isLoogedIn, login, resendVerificationLink, signup, verifyEmailToken } from "../controllers/guestAuthControllers.js";
import { authenticateguest } from "../middlewares/dualBaseAuthMiddleware.js";



const router=express.Router();

router.post("/signup",signup);
router.post("/login",login);
router.get("/status",isLoogedIn);
router.get("/varify-email-token",authenticateguest,verifyEmailToken);
router.get("/resend-verification-link",authenticateguest,resendVerificationLink);
router.get("/google",getGoogleLoginPage);
router.get("/google/callback",getGoogleLoginCallback);
export default router;