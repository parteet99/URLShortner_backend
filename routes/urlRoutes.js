import { requireUser } from "../middleware/auth.js";
import pool from "../config/db.js";
import express from "express";

import { createUrl, getUrls, deletedUrl } from "../controller/urlController.js";

const router = express.Router();

router.get("/all", requireUser, getUrls);
router.post("/shorten", createUrl);
router.delete("/:shortCode", requireUser, deletedUrl);

router.patch("/:shortCode", requireUser, async (req, res) => {
    if (typeof req.body?.active !== "boolean")
        return res.status(400).json({ message: "Invalid status" });
    const result = await pool.query(
        "UPDATE urls SET is_active=$1 WHERE short_code=$2 AND user_id=$3 RETURNING *",
        [req.body.active, req.params.shortCode, req.session.user_id],
    );
    if (!result.rowCount)
        return res.status(404).json({ message: "URL not found" });
    res.json({ data: result.rows[0] });
});

export default router;
