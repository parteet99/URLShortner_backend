import { createHash, randomBytes } from "node:crypto";
import pool from "../config/db.js";

const cookie = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api" };
const digest = token => createHash("sha256").update(token).digest("hex");

export async function issueSession(db, userId = null) {
    const token = randomBytes(32).toString("hex");
    const key = digest(token);
    await db.query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES ($1,$2,now()+interval '90 days')", [key, userId]);
    return { token, key };
}

export function setSession(res, token) {
    res.cookie("shortener_session", token, { ...cookie, maxAge: 90 * 86400000 });
}

export async function identify(req, res, next) {
    res.set("Cache-Control", "no-store");
    const token = req.headers.cookie?.match(/(?:^|;\s*)shortener_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    if (token) {
        const result = await pool.query("SELECT s.*, u.email FROM sessions s LEFT JOIN users u ON u.id=s.user_id WHERE token_hash=$1 AND expires_at>now()", [digest(token)]);
        req.session = result.rows[0];
    }
    next();
}

export function requireUser(req, res, next) {
    if (req.session?.user_id) return next();
    res.status(401).json({ message: "Log in to access your links." });
}
