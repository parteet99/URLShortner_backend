import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db.js";

import authRoutes from "./routes/auth.js";
import { identify, requireUser } from "./middleware/auth.js";
import urlRoutes from "./routes/urlRoutes.js";
import urlAnalytics from "./routes/analyticsRoutes.js";
import { redirectUrl } from "./controller/urlController.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

//middleware
app.use(
    cors({
        origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
        credentials: true,
    }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    "/api",
    (req, res, next) => {
        const origin = req.get("origin");
        if (
            origin &&
            origin !== (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
        )
            return res.status(403).json({ message: "Origin is not allowed." });
        next();
    },
    identify,
);
app.use("/api/auth", authRoutes);

// url
app.use("/api/url", urlRoutes);

// analytics
app.use("/api/analytics", requireUser, urlAnalytics);

// redirect route
app.get("/:shortCode", redirectUrl);

async function startServer() {
    try {
        await pool.query("SELECT NOW()");
        console.log(`Database Connected`);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed");
        process.exit(1);
    }
}

startServer();
