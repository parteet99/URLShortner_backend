import express from "express";
import { overallAnalytics, dailyClicks, recentUrls, topUrls, urlAnalytics, overallDailyClickStatistics } from "../controller/analyticsController.js"

const router = express.Router();

// Get overall analytics
router.get("/overview", overallAnalytics);

// Get top performing URLs
router.get("/top", topUrls);

// Get recently created URLs
router.get("/recent", recentUrls);

// Get daily click statistics for a specific URL
router.get("/:id/daily-clicks", dailyClicks);

// get overall daily click statistics
router.get("/daily-clicks", overallDailyClickStatistics)

// Get analytics for a specific URL
router.get("/:id", urlAnalytics);

export default router;