import express from "express";

import {
    createUrl,
    redirectUrl,
    getUrls,
    deletedUrl
} from "../controller/urlController.js";

const router = express.Router();

router.get("/all", getUrls);
router.post("/shorten", createUrl);
// router.get("/:id", redirectUrl);
router.delete("/:shortCode", deletedUrl);

export default router;