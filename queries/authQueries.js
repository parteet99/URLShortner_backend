import pool from "../config/db.js";

// create new user
export const createNewUser = async (name, email, passwordHash) => {
    const query = `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, is_active, created_at
    `;
    const params = [name, email, passwordHash];
    const result = await pool.query(query, params);

    return result.rows[0];
}


// get user by email
export const getUserByEmail = async (email) => {
    const query = `SELECT id, name, email, password_hash, is_active FROM users WHERE LOWER(email) = LOWER($1)`
    const params = [email];
    const result = await pool.query(query, params);

    return result.rows[0];
}


// get user by id
export const getUserById = async (id) => {
    const query = `SELECT id, name, email, is_active FROM users WHERE id = $1`;
    const params = [id];
    const result = await pool.query(query, params);

    return result.rows[0];
}


