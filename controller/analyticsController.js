import { getDailyClicks, getOverallAnalytics, getRecentUrls, getUrlAnalytics, performingUrl, getOverallDailyClicks } from "../queries/analytics.js";

//get overall analytics
export const overallAnalytics = async (req, res) => {
    try {
        const analytics = await getOverallAnalytics(req.session.user_id);

        return res.status(200).json({
            success: true, 
            message: "Overall analytics fetched successfully",
            data: analytics
        })
    } catch (error) {
        console.error("Error fetching overall analytics", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch overall URLs"
        })
    }
}


// get analytics for specific url
export const urlAnalytics = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid URL ID"
            });
        }

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "URL id is required"
            })
        }

        const analytics = await getUrlAnalytics(id, req.session.user_id);
        if (!analytics) {
            return res.status(404).json({
                success: false,
                message: "URL not found",
            })
        }

        return res.status(200).json({
            success: true,
            message: "URL analytics fetched successfully",
            data: analytics
        })

    } catch (error) {
        console.error("Error fetching specific url", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch specific URL"
        })
    }
}


// get top performing urls
export const topUrls = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 10, 1),
            100
        );

        const urls = await performingUrl(limit, req.session.user_id);

        return res.status(200).json({
            success: true,
            message: "Top URLs fetched successfully",
            data: urls
        })
    } catch (error) {
        console.error("Top urls fetching error", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch top URLs"
        })
    }
}


// get recently created urls
export const recentUrls = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 10, 1),
            100
        );

        const urls = await getRecentUrls(limit, req.session.user_id);

        return res.status(200).json({
            success: true,
            message: "Recent URLs fetched successfully",
            data: urls
        })
    } catch (error) {
        console.error("Error fetching recent urls", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch recent URLs"
        })
    }
}



// get daily click statistics
export const dailyClicks = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid URL ID"
            });
        }

        const analytics = await getUrlAnalytics(id, req.session.user_id);
        if (!analytics) {
            return res.status(404).json({
                success: false,
                message: "URL not found"
            });
        }

        const clicks = await getDailyClicks(id, req.session.user_id);

        return res.status(200).json({
            success: true,
            message: "Daily clicks statisticed fetched successfully",
            data: clicks
        })
    } catch (error) {
        console.error("Daily click error", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch daily clicks statistics"
        })
    }
}

// get overall daily click statistics
export const overallDailyClickStatistics = async (req, res) => {
    try {
        const analytics = await getOverallDailyClicks(req.session.user_id);

        return res.status(200).json({
            success: true,
            message: "Overall daily clicks fetched successfully",
            data: analytics
        })
    } catch (error) {
        console.error("Error fetching overall daily clicks", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch overall daily clicks"
        })
    }
}