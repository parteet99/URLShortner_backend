import pool from "../config/db.js";

// create shortened url
export async function createShortUrl(originalUrl, shortCode, session) {
    // Reserving a guest slot and inserting its link succeed or roll back together.
    const query = `
        WITH slot AS (
            UPDATE sessions SET guest_used=guest_used+1
            WHERE token_hash=$3 AND user_id IS NULL AND guest_used<2
            RETURNING token_hash
        )
        INSERT INTO urls(original_url,short_code,user_id,guest_key)
        SELECT $1,$2,$4,CASE WHEN $4::bigint IS NULL THEN $3 END
        WHERE $4::bigint IS NOT NULL OR EXISTS (SELECT FROM slot)
        RETURNING id,original_url,short_code,clicks,created_at,is_active
    `;
    return (await pool.query(query,[originalUrl,shortCode,session.token_hash,session.user_id])).rows[0];
}

// get url by short code
export const getUrlByCode = async (shortCode) => {
    const query = `
        SELECT * FROM urls WHERE short_code = $1
    `
    const params = [shortCode];
    const result = await pool.query(query, params);

    return result.rows[0];
}

// get all shortened urls
export const getAllUrls = async (userId) => {
    const query = `
        SELECT * FROM urls WHERE user_id=$1 ORDER BY created_at DESC;
    `
    const result = await pool.query(query,[userId]);

    return result.rows;
}


// increment url clicks
export const incrementClicks = async (shortCode) => {
    const query = `
        WITH updated_url AS (
            UPDATE urls
            SET
                clicks = clicks + 1,
                last_clicked_at = CURRENT_TIMESTAMP
            WHERE short_code = $1
                AND is_active = true
            RETURNING *
        ),
        recorded_click AS (
            INSERT INTO url_clicks (url_id)
            SELECT id FROM updated_url
            RETURNING id
        )
        SELECT * FROM updated_url
    `
    const params = [shortCode];
    const result = await pool.query(query, params);

    return result.rows[0];
}


// delete shortened urls
export const deleteUrl = async (shortCode,userId) => {
    const query = `
        DELETE FROM urls
        WHERE short_code = $1 AND user_id=$2
        RETURNING *
    `
    const params = [shortCode,userId];
    const result = await pool.query(query, params);

    return result.rows[0];
}

