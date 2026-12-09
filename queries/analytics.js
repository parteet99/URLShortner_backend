import pool from "../config/db.js";

// get overall analytics
export const getOverallAnalytics = async (userId) => {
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
        FROM urls WHERE user_id=$1
    `
    const result = await pool.query(query,[userId]);

    return result.rows[0];
}

// get analytics of particular url
export const getUrlAnalytics = async (id,userId) => {
    const query = `
        SELECT id, original_url, short_code, clicks, is_active, created_at
        FROM urls
        WHERE id = $1 AND user_id=$2
    `
    const params = [id,userId];
    const result = await pool.query(query, params);

    return result.rows[0];
}


// get top performing URL
export const performingUrl = async (limit,userId) => {
    const query = `
        SELECT id, original_url, short_code, clicks, created_at
        FROM urls
        WHERE is_active = true AND user_id=$2
        ORDER BY clicks DESC, created_at DESC
        LIMIT $1
    `
    const params = [limit,userId];
    const result = await pool.query(query, params);

    return result.rows;
}

// get recently created URLs
export const getRecentUrls = async (limit,userId) => {
    const query = `
        SELECT id, original_url, short_code, clicks, created_at, is_active
        FROM urls WHERE user_id=$2
        ORDER BY created_at DESC
        LIMIT $1
    `
    const params = [limit,userId];
    const result = await pool.query(query, params);

    return result.rows;
}


// get daily click statistics
export const getDailyClicks = async (id,userId) => {
    const query = `
        SELECT
            DATE(clicked_at) AS click_date,
            COUNT(*) AS total_clicks
        FROM url_clicks JOIN urls ON urls.id=url_id
        WHERE url_id = $1 AND user_id=$2
        GROUP BY DATE(clicked_at)
        ORDER BY click_date ASC
    `
    const params = [id,userId];
    const result = await pool.query(query, params);
    return result.rows;
}

// get overall daily clicks
export const getOverallDailyClicks = async (userId) => {
    const query = `
        SELECT
            DATE(clicked_at) AS click_date,
            COUNT(*)::INTEGER AS total_clicks
        FROM url_clicks JOIN urls ON urls.id=url_id WHERE user_id=$1
        GROUP BY DATE(clicked_at)
        ORDER BY click_date ASC
    `
    const result = await pool.query(query,[userId]);
    return result.rows;

    // used ::INTEGER because postgreSQL return COUNT(*) as bigint, which the pg library normally returns as a string. Returning a number makes frontend chart integration easier.
}
