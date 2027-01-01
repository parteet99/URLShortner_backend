import express from "express";
import rateLimit from "express-rate-limit";

import {
    registerUser,
    loginUser,
    getProfile
} from "../controllers/authController.js";

import authenticateUser from "../middleware/authMiddleware.js";

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many attempts. Please try again later."
    }
});

// Public routes
router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

// Protected routes
router.get("/profile", authenticateUser, getProfile);

export default router;