import pool from "../config/db.js";

// create shortened url
export const createShortUrl = async (originalUrl, shortCode) => {
    const query = `
        INSERT INTO urls (original_url, short_code)
        VALUES ($1, $2)
        RETURNING *
    `
    const params = [originalUrl, shortCode];
    const result = await pool.query(query, params);

    return result.rows[0];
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
export const getAllUrls = async () => {
    const query = `
        SELECT * FROM urls ORDER BY created_at DESC;
    `
    const result = await pool.query(query);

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
export const deleteUrl = async (shortCode) => {
    const query = `
        DELETE FROM urls
        WHERE short_code = $1
        RETURNING *
    `
    const params = [shortCode];
    const result = await pool.query(query, params);

    return result.rows[0];
}

// Change URL status
export const changeStatus = async (shortCode) => {
    const query = `
        UPDATE urls
        SET is_active = NOT is_active
        WHERE short_code = $1
        RETURNING *
        `
    const params = [shortCode];
    const result = await pool.query(query, params);
    return result.rows[0];
}

