import mongoose, { isValidObjectId } from "mongoose";
import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// ------------------------------------------------------------
// 1️⃣ TOGGLE SUBSCRIPTION (subscribe/unsubscribe a channel)
// ------------------------------------------------------------
const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!isValidObjectId(channelId)) {
        throw new ApiError(400, "Invalid channel ID");
    }

    // user who is subscribing
    const subscriberId = req.user?._id;

    if (!subscriberId) {
        throw new ApiError(401, "Unauthorized user");
    }

    // check if already subscribed
    const existingSub = await Subscription.findOne({
        channel: channelId,
        subscriber: subscriberId
    });

    // If subscribed → Unsubscribe
    if (existingSub) {
        await Subscription.findByIdAndDelete(existingSub._id);

        return res
            .status(200)
            .json(new ApiResponse(200, { subscribed: false }, "Unsubscribed successfully"));
    }

    // Else subscribe
    const newSub = await Subscription.create({
        channel: channelId,
        subscriber: subscriberId
    });

    return res
        .status(200)
        .json(new ApiResponse(200, { subscribed: true, subscription: newSub }, "Subscribed successfully"));
});

// ------------------------------------------------------------
// 2️⃣ GET ALL SUBSCRIBERS OF A CHANNEL
// ------------------------------------------------------------
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!isValidObjectId(channelId)) {
        throw new ApiError(400, "Invalid channel ID");
    }

    // find all users subscribed to this channel
    const subscribers = await Subscription.find({ channel: channelId })
        .populate("subscriber", "username email fullname avatar");

    return res
        .status(200)
        .json(new ApiResponse(200, subscribers, "Channel subscribers fetched successfully"));
});

// ------------------------------------------------------------
// 3️⃣ GET ALL CHANNELS A USER HAS SUBSCRIBED TO
// ------------------------------------------------------------
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params;

    if (!isValidObjectId(subscriberId)) {
        throw new ApiError(400, "Invalid subscriber ID");
    }

    // find all channels to which the user is subscribed
    const channels = await Subscription.find({ subscriber: subscriberId })
        .populate("channel", "username email fullname avatar");

    return res
        .status(200)
        .json(new ApiResponse(200, channels, "Subscribed channels fetched successfully"));
});

// ------------------------------------------------------------

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
};
