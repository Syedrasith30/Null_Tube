import { Router } from 'express';
import {
    getSubscribedChannels,
    getUserChannelSubscribers,
    toggleSubscription,
} from "../controllers/subscription.controller.js"

import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// Apply JWT middleware to all subscription routes
router.use(verifyJWT);

/*
|--------------------------------------------------------------------------
| INDIVIDUAL ENDPOINTS
|--------------------------------------------------------------------------
*/

// 1️⃣ Toggle subscription to a channel
// POST: /api/v1/subscriptions/subscribe/:channelId
router.post("/subscribe/:channelId", toggleSubscription);

// 2️⃣ Get all subscribers of a specific channel
// GET: /api/v1/subscriptions/channel/:channelId/subscribers
router.get("/channel/:channelId", getUserChannelSubscribers);

// 3️⃣ Get all channels a user is subscribed to
// GET: /api/v1/subscriptions/user/:subscriberId/channels
router.get("/user/:subscriberId/channels", getSubscribedChannels);

export default router;
