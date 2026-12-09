import express from "express";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import pool from "../config/db.js";
import { issueSession, setSession } from "../middleware/auth.js";

const router = express.Router();
const derive = promisify(scrypt);

router.get("/session", async (req,res) => {
    if (!req.session) setSession(res, (await issueSession(pool)).token);
    res.json({user:req.session?.email || null, remaining:2-(req.session?.guest_used || 0)});
});

router.post(["/login","/signup"], async (req,res) => {
    const signup = req.path === "/signup";
    const email = typeof req.body?.email === "string" && req.body.email.trim().toLowerCase();
    const password = req.body?.password;
    if (!email || email.length>254 || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== "string" || password.length>256 || password.length<8)
        return res.status(400).json({message:"Enter a valid email and a password of 8–256 characters."});

    let user;
    let hash;
    if (signup) {
        const salt = randomBytes(16).toString("hex");
        hash = salt + ":" + (await derive(password,salt,64)).toString("hex");
    } else {
        user = (await pool.query("SELECT * FROM users WHERE email=$1",[email])).rows[0];
        const [salt, expected] = (user?.password_hash || "missing:").split(":");
        const candidate = await derive(password,salt,64);
        if (!user || !timingSafeEqual(candidate,Buffer.from(expected,"hex")))
            return res.status(401).json({message:"Incorrect email or password."});
    }
    const db = await pool.connect();
    try {
        await db.query("BEGIN");
        if (signup) user = (await db.query("INSERT INTO users(email,password_hash) VALUES ($1,$2) RETURNING id",[email,hash])).rows[0];
        if (req.session) {
            const old = await db.query("DELETE FROM sessions WHERE token_hash=$1 RETURNING user_id",[req.session.token_hash]);
            if (old.rowCount && !old.rows[0].user_id)
                await db.query("UPDATE urls SET user_id=$1,guest_key=NULL WHERE guest_key=$2",[user.id,req.session.token_hash]);
        }
        const {token} = await issueSession(db,user.id);
        await db.query("COMMIT");
        setSession(res,token);
        res.status(signup ? 201 : 200).json({user:email});
    } catch (error) {
        await db.query("ROLLBACK");
        if (error.code === "23505") return res.status(409).json({message:"An account already uses that email."});
        throw error;
    } finally { db.release(); }
});

router.post("/logout", async (req,res) => {
    if (req.session) await pool.query("DELETE FROM sessions WHERE token_hash=$1",[req.session.token_hash]);
    res.clearCookie("shortener_session",{path:"/api"});
    res.sendStatus(204);
});
export default router;
