import express from "express";
import path from "path";   // ✅ re-enable path
import ocrRoutes from "./routes/ocr.routes.js";
import translateRoutes from "./routes/translate.routes.js";
import bothRoute from "./routes/both.route.js";
import getHistoryRoute from "./routes/guestHistory.route.js";
import guestAuthRoutes from "./routes/guestAuth.routes.js";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import cors from "cors";
import requestIp from "request-ip";

const app = express();
dotenv.config();

app.use(cors({
  origin: "http://localhost:5173", // your React app URL
  credentials: true,               // allow cookies
}));

app.use(cookieParser());
app.use(express.json());
app.use(requestIp.mw());

// ✅ serve uploads folder
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Routes
app.use("/ocr", ocrRoutes);
app.use("/text", translateRoutes);
app.use("/ocrAtran", bothRoute);
app.use("/auth", guestAuthRoutes);
app.use("/guest", getHistoryRoute);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

app.get("/", async (req, res) => {
  res.status(200).json({ message: "tatvamasi" });
});
