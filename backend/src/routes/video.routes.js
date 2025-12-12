// video.routes.js

import { Router } from "express";
import {
    deleteVideo,
    getAllVideos,
    getMyVideos,
    getVideoById,
    publishAVideo,
    togglePublishStatus,
    updateVideo,
} from "../controllers/video.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

// Apply JWT to all video routes
router.use(verifyJWT);

/* ------------------------------------------------
   📌 1. Get All Videos (Separate endpoint)
------------------------------------------------ */
router.get("/getAllVideos", getAllVideos);

/* ------------------------------------------------
   📌 1.5. Get My Videos (Current user's videos)
------------------------------------------------ */
router.get("/getMyVideos", getMyVideos);

/* ------------------------------------------------
   📌 2. Publish a Video (Separate endpoint)
------------------------------------------------ */
router.post(
    "/publishVideo",
    upload.fields([
        { name: "videoFile", maxCount: 1 },
        { name: "thumbnail", maxCount: 1 }
    ]),
    publishAVideo
);

/* ------------------------------------------------
   📌 3. Get Video By ID
------------------------------------------------ */
router.get("/getVideoById/:videoId", getVideoById);

/* ------------------------------------------------
   📌 4. Update Video
------------------------------------------------ */
router.patch(
    "/updateVideo/:videoId",
    upload.single("thumbnail"),
    updateVideo
);

/* ------------------------------------------------
   📌 5. Delete Video
------------------------------------------------ */
router.delete("/deleteVideo/:videoId", deleteVideo);

/* ------------------------------------------------
   📌 6. Toggle Publish Status
------------------------------------------------ */
router.patch("/togglePublish/:videoId", togglePublishStatus);

export default router;
