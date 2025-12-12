import { Router } from "express";
import {
    addComment,
    deleteComment,
    getVideoComments,
    updateComment,
} from "../controllers/comment.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// Apply JWT to all comment routes
router.use(verifyJWT);

// 1️⃣ Get comments for a video
// GET /comments/video/:videoId
router.get("/video/:videoId", getVideoComments);

// 2️⃣ Add comment to a video
// POST /comments/video/:videoId
router.post("/video/:videoId", addComment);

// 3️⃣ Update a comment
// PATCH /comments/comment/:commentId
router.patch("/comment/:commentId", updateComment);

// 4️⃣ Delete a comment
// DELETE /comments/comment/:commentId
router.delete("/comment/:commentId", deleteComment);

export default router;
