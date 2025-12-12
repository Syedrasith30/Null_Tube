import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// -------------------------------------------------------------
// 1️⃣ TOGGLE LIKE ON VIDEO
// -------------------------------------------------------------
const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid videoId");
    }

    const userId = req.user._id;

    const existing = await Like.findOne({
        video: videoId,
        likedBy: userId
    });

    if (existing) {
        await existing.deleteOne();
        return res.status(200).json(
            new ApiResponse(200, { liked: false }, "Video unliked successfully")
        );
    }

    const like = await Like.create({
        video: videoId,
        likedBy: userId
    });

    return res.status(200).json(
        new ApiResponse(200, { liked: true, like }, "Video liked successfully")
    );
});

// -------------------------------------------------------------
// 2️⃣ TOGGLE LIKE ON COMMENT
// -------------------------------------------------------------
const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid commentId");
    }

    const userId = req.user._id;

    const existing = await Like.findOne({
        comment: commentId,
        likedBy: userId
    });

    if (existing) {
        await existing.deleteOne();
        return res.status(200).json(
            new ApiResponse(200, { liked: false }, "Comment unliked successfully")
        );
    }

    const like = await Like.create({
        comment: commentId,
        likedBy: userId
    });

    return res.status(200).json(
        new ApiResponse(200, { liked: true, like }, "Comment liked successfully")
    );
});

// -------------------------------------------------------------
// 3️⃣ TOGGLE LIKE ON TWEET
// -------------------------------------------------------------
const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweetId");
    }

    const userId = req.user._id;

    const existing = await Like.findOne({
        tweet: tweetId,
        likedBy: userId
    });

    if (existing) {
        await existing.deleteOne();
        return res.status(200).json(
            new ApiResponse(200, { liked: false }, "Tweet unliked successfully")
        );
    }

    const like = await Like.create({
        tweet: tweetId,
        likedBy: userId
    });

    return res.status(200).json(
        new ApiResponse(200, { liked: true, like }, "Tweet liked successfully")
    );
});

// -------------------------------------------------------------
// 4️⃣ GET ALL LIKED VIDEOS BY USER
// -------------------------------------------------------------
const getLikedVideos = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const likes = await Like.find({ likedBy: userId, video: { $exists: true } })
        .populate("video");

    return res.status(200).json(
        new ApiResponse(200, likes, "Liked videos fetched successfully")
    );
});

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
};
