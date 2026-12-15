import express from "express";

import {
    createUrl,
    redirectUrl,
    getUrls,
    deletedUrl,
    updateUrlStatus
} from "../controller/urlController.js";

const router = express.Router();

router.get("/all", getUrls);
router.post("/shorten", createUrl);
// router.get("/:id", redirectUrl);
router.delete("/:shortCode", deletedUrl);
router.patch("/:id/status", updateUrlStatus);

export default router;