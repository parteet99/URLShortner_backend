import express from "express";
import {
    registerUser,
    loginUser,
    getProfile,
    logoutUser
} from "../controller/authController.js";
import authenticateUser from "../middleware/authMiddleware.js";
import { authLimiter } from "../utils/RateLimit.js";

const router = express.Router();

// Public routes
router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/logout", logoutUser);

// Protected routes
router.get("/profile", authenticateUser, getProfile);

export default router;