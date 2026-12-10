import pool from "../config/db.js";

// get overall analytics
export const getOverallAnalytics = async () => {
    const query = `
        SELECT
            COUNT(*) AS total_urls,
            COUNT(*) FILTER (
                WHERE is_active = true
            ) AS active_urls,
            COUNT(*) FILTER (
                WHERE is_active = false
            ) AS inactive_urls,
            COALESCE(SUM(clicks), 0) AS total_clicks,
            COALESCE(AVG(clicks), 0) AS average_clicks
        FROM urls
    `
    const result = await pool.query(query);

    return result.rows[0];
}

// get analytics of particular url
export const getUrlAnalytics = async (id) => {
    const query = `
        SELECT id, original_url, short_code, clicks, is_active, created_at
        FROM urls
        WHERE id = $1
    `
    const params = [id];
    const result = await pool.query(query, params);

    return result.rows[0];
}


// get top performing URL
export const performingUrl = async (limit = 10) => {
    const query = `
        SELECT id, original_url, short_code, clicks, created_at
        FROM urls
        WHERE is_active = true
        ORDER By created_at DESC
        LIMIT $1
    `
    const params = [limit];
    const result = await pool.query(query, params);

    return result.rows;
}

// get recently created URLs
export const getRecentUrls = async (limit = 10) => {
    const query = `
        SELECT id, original_url, short_code, clicks, created_at
        FROM urls
        ORDER BY created_at DESC
        LIMIT $1
    `
    const params = [limit];
    const result = await pool.query(query, params);

    return result.rows;
}


// get daily click statistics
export const getDailyClicks = async (id) => {
    const query = `
        SELECT
            DATE(clicked_at) AS click_date,
            COUNT(*) AS total_clicks
        FROM url_clicks
        WHERE url_id = $1
        GROUP BY DATE(clicked_at)
        ORDER BY click_date ASC
    `
    const params = [id];
    const result = await pool.query(query, params);
    return result.rows;
}

// get overall daily clicks
export const getOverallDailyClicks = async () => {
    const query = `
        SELECT
            DATE(clicked_at) AS click_date,
            COUNT(*)::INTEGER AS total_clicks
        FROM url_clicks
        GROUP BY DATE(clicked_at)
        ORDER BY click_date ASC
    `
    const result = await pool.query(query);
    return result.rows;
}
