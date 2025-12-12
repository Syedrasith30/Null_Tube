import { Router } from "express";
import {
    getLikedVideos,
    toggleCommentLike,
    toggleVideoLike,
    toggleTweetLike,
} from "../controllers/like.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// Protect all like routes
router.use(verifyJWT);

// 1️⃣ Toggle like on video
// POST /likes/video/:videoId/toggle
router.post("/video/:videoId/toggle", toggleVideoLike);

// 2️⃣ Toggle like on comment
// POST /likes/comment/:commentId/toggle
router.post("/comment/:commentId/toggle", toggleCommentLike);

// 3️⃣ Toggle like on tweet
// POST /likes/tweet/:tweetId/toggle
router.post("/tweet/:tweetId/toggle", toggleTweetLike);

// 4️⃣ Get all liked videos by logged-in user
// GET /likes/videos
router.get("/videos", getLikedVideos);

export default router;
