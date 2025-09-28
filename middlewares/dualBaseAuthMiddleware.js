import jwt from 'jsonwebtoken';
import { findById } from '../services/guestAuthServices.js';
import { refreshTokens } from '../services/duolAuthServices.js';
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// export const authenticateguest =async (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith("Bearer")) {
//     return res.status(401).json({ message: "Authorization token missing" });
//   }


//   const token = authHeader.split(" ")[1];

//   try {
//     const decoded = jwt.verify(token, JWT_SECRET);

//  const guest = await findById(decoded.guestId);
//     if (!guest) {
//       return res.status(401).json({ message: "guest not found" });
//     }
//     req.guest = {
//       id: guest.id,
//       full_name: guest.full_name,
//       email: guest.email,
//     };

//     next();
//   } catch (err) {
//     return res.status(401).json({ message: "Invalid or expired token" });
//   }
// };


export const authenticateguest = async (req, res, next) => {
  console.log("hitted");
  
  const accessToken = req.cookies.access_token;
  const refreshToken = req.cookies.refresh_token;
  // console.log(`accessToken:${accessToken},RefresToken:${refreshToken}`);
  
  req.guest = null;

  if (!accessToken && !refreshToken) {
    return res.status(200).json({ message: "Authorization token missing" });
  }

  // 🔹 1. Try Access Token first
  if (accessToken) {
    try {
      const decoded = jwt.verify(accessToken, JWT_SECRET);

      const guest = await findById(decoded.guestId);
      if (!guest) {
        return res.status(401).json({ message: "guest not found" });
      }

      req.guest = {
        id: guest.id,
        full_name: guest.name,
        email: guest.email,
      };

      return next(); // ✅ Access token valid
    } catch (err) {
      console.log("Access token expired or invalid, trying refresh...");
      // don’t return here → let refresh logic run
    }
  }

  // 🔹 2. If Access failed or missing → Try Refresh Token
  if (refreshToken) {
    try {
      const { newAccessToken, newRefreshToken, guest } =
        await refreshTokens(refreshToken);

      if (!guest) {
        return res.status(401).json({ message: "guest not found" });
      }

      req.guest = guest;

      const baseConfig = { httpOnly: true, secure: true };

      res.cookie("access_token", newAccessToken, {
        ...baseConfig,
        maxAge: 15 * 60 * 1000, // 15 minutes
      });

      res.cookie("refresh_token", newRefreshToken, {
        ...baseConfig,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return next(); // ✅ Refreshed successfully
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired refresh token" });
    }
  }

  // 🔹 3. No valid token found
  return res.status(401).json({ message: "Authentication failed" });
};
