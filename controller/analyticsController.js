import { getDailyClicks, getOverallAnalytics, getRecentUrls, getUrlAnalytics, performingUrl } from "../queries/analytics";

//get overall analytics
export const overallAnalytics = async (req, res) => {
    try {
        const analytics = await getOverallAnalytics();

        return res.status(200).json({
            success: true, 
            message: "Overall analytics fetched successfully",
            data: analytics
        })
    } catch (error) {
        console.error("Error fetching overall analytics", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}


// get analytics for specific url
export const urlAnalytics = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "URL id is required"
            })
        }

        const analytics = await getUrlAnalytics(id);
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
            message: "Internal server error"
        })
    }
}