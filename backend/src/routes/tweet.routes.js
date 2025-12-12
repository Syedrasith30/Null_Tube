import { Router } from "express";
import {
    createTweet,
    deleteTweet,
    getUserTweets,
    updateTweet,
} from "../controllers/tweet.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.use(verifyJWT); // Protect all tweet routes

// 1️⃣ Create a Tweet
// POST /tweets/create
router.post("/create", createTweet);

// 2️⃣ Get all tweets of a user
// GET /tweets/user/:userId
router.get("/user/:userId", getUserTweets);

// 3️⃣ Update a tweet
// PATCH /tweets/update/:tweetId
router.patch("/update/:tweetId", updateTweet);

// 4️⃣ Delete a tweet
// DELETE /tweets/delete/:tweetId
router.delete("/delete/:tweetId", deleteTweet);

export default router;
