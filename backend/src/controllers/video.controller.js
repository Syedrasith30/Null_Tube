import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary, deleteFromCloudinary} from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 10,
        query = "",
        sortBy = "createdAt",
        sortType = "desc",
        userId
    } = req.query;

    const match = {};

    if (query) {
        match.title = { $regex: query, $options: "i" };
    }

    if (userId) {
        match.owner = userId;
    }

    const sort = {};
    sort[sortBy] = sortType === "desc" ? -1 : 1;

    const videos = await Video.aggregatePaginate(
        Video.aggregate([{ $match: match }, { $sort: sort }]),
        { page, limit }
    );

    return res
        .status(200)
        .json(new ApiResponse(200, videos, "Videos fetched successfully"));
});

const getMyVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, sortBy = "createdAt", sortType = "desc" } = req.query;
    const userId = req.user._id;

    const match = { owner: new mongoose.Types.ObjectId(userId) };

    const sort = {};
    sort[sortBy] = sortType === "desc" ? -1 : 1;

    const videos = await Video.aggregatePaginate(
        Video.aggregate([{ $match: match }, { $sort: sort }]),
        { page, limit }
    );

    return res
        .status(200)
        .json(new ApiResponse(200, videos, "User videos fetched successfully"));
});

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body;

    if (!title || !description) {
        throw new ApiError(400, "Title and description are required");
    }

    const videoFileLocalPath = req.files?.videoFile?.[0]?.path;
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

    if (!videoFileLocalPath) throw new ApiError(400, "Video file is missing");
    if (!thumbnailLocalPath) throw new ApiError(400, "Thumbnail is missing");

    // Upload to Cloudinary
    const videoCloud = await uploadOnCloudinary(videoFileLocalPath);
    if (!videoCloud) throw new ApiError(500, "Failed to upload video to cloud storage");

    const thumbCloud = await uploadOnCloudinary(thumbnailLocalPath);
    if (!thumbCloud) {
        // thumbnail upload failed — delete the previously uploaded video to avoid orphaned assets
        try {
            await deleteFromCloudinary(videoCloud.public_id, videoCloud.resource_type || "video");
        } catch (err) {
            // best-effort cleanup, log but continue to throw main error
            console.error("Failed to clean up partially uploaded video:", err?.message || err);
        }

        throw new ApiError(500, "Failed to upload thumbnail to cloud storage");
    }

    const video = await Video.create({
        videoFile: videoCloud.url,
        thumbnail: thumbCloud.url,
        duration: videoCloud.duration,
        title,
        description,
        owner: req.user._id
    });

    return res
        .status(201)
        .json(new ApiResponse(201, video, "Video published successfully"));
});


const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    const userId = req.user?._id;

    const video = await Video.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(videoId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {
                        $project: {
                            username: 1,
                            email: 1,
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                owner: {
                    $first: "$owner"
                }
            }
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "video",
                as: "likes"
            }
        },
        {
            $addFields: {
                likesCount: {
                    $size: "$likes"
                },
                isLiked: {
                    $cond: {
                        if: { $in: [userId, "$likes.likedBy"] },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "owner._id",
                foreignField: "channel",
                as: "subscribers"
            }
        },
        {
            $addFields: {
                "owner.subscribersCount": {
                    $size: "$subscribers"
                },
                "owner.isSubscribed": {
                    $cond: {
                        if: { $in: [userId, "$subscribers.subscriber"] },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                likes: 0,
                subscribers: 0
            }
        }
    ]);

    if (!video?.length) {
        throw new ApiError(404, "Video not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, video[0], "Video fetched successfully"));
});


const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: update video details like title, description, thumbnail

})

// deleteVideo controller
const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    // 1️⃣ Check if video exists
    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    // 2️⃣ Restrict deletion to owner ONLY
    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to delete this video");
    }

    // 3️⃣ Delete video from MongoDB
    await Video.deleteOne({ _id: videoId });

    return res.status(200).json(
        new ApiResponse(200, {}, "Video deleted successfully")
    );
});



const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    const video = await Video.findById(videoId);

    if (!video) throw new ApiError(404, "Video not found");

    video.isPublished = !video.isPublished;

    await video.save();

    return res
        .status(200)
        .json(new ApiResponse(200, video, "Publish status updated"));
});


export {
    getAllVideos,
    getMyVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}
