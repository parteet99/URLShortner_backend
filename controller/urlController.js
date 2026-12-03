import {
    createShortUrl,
    deleteUrl,
    getAllUrls,
    getUrlByCode,
    incrementClicks
} from "../queries/urlQueries.js";

import { nanoid } from "nanoid";


//create short url
export const createUrl = async (req, res) => {
    try {
        const { originalUrl } = req.body;

        if (!originalUrl) {
            return res.status(400).json({
                success: false,
                message: "URL is required"
            });
        }

        // validate url
        let parseUrl;

        try {
            parseUrl = new URL(originalUrl);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid URL format"
            })
        }

        if (!["http:", "https:"].includes(parseUrl.protocol)) {
            return res.status(400).json({
                success: false,
                message: "Only HTTP and HTTPS URLs are allowed."
            })
        }

        const shortCode = nanoid(7);
        const newUrl = await createShortUrl(
            originalUrl,
            shortCode
        );

        return res.status(201).json({
            success: true,
            message: "Short URL created successfully",
            data: {
                ...newUrl,
                shortUrl: `${req.protocol}://${req.get("host")}/${shortCode}`
            }
        })


    } catch (error) {
        console.error("Create url error", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

// redirect to original url
export const redirectUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const url = await getUrlByCode(shortCode);
        if (!url) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found"
            });
        }

        await incrementClicks(shortCode);

        return res.redirect(url.original_url);
    } catch (error) {
        console.error("Error redirecting to original url", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

// get all urls
export const getUrls = async (req, res) => {
    try {
        const urls = await getAllUrls();

        return res.status(200).json({
            success: true,
            message: "URLs fetched successfully.",
            data: urls
        })
    } catch (error) {
        console.error("Error getting urls", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

// delete url
export const deletedUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const deletedUrl = await deleteUrl(shortCode);
        if (!deletedUrl) {
            return res.status(400).json({
                success: false,
                message: "Short URL not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "URL deleted successfully.",
        })
    } catch (error) {
        console.error("Error deleting url", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}
