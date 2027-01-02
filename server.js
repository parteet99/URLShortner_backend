import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db.js";

import urlRoutes from "./routes/urlRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import urlAnalytics from "./routes/analyticsRoutes.js";
import { redirectUrl } from "./controller/urlController.js";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

//middleware
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// authentication route
app.use("/api/auth", authRoutes);

// url
app.use("/api/url", urlRoutes);

// analytics
app.use("/api/analytics", urlAnalytics)

// redirect route
app.use("/:shortCode", redirectUrl);


async function startServer() {
    try {
        await pool.query("SELECT NOW()");
        console.log(`Database Connected`);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    } catch (error) {
        console.error("Server startup failed");
        process.exit(1);
    }
}

startServer();

