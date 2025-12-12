import { Router } from "express";
import {
    createPlaylist,
    deletePlaylist,
    getPlaylistById,
    getUserPlaylists,
    removeVideoFromPlaylist,
    addVideoToPlaylist,
    updatePlaylist,
} from "../controllers/playlist.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// Apply JWT to all playlist routes
router.use(verifyJWT);

// 1️⃣ Create playlist
// POST /playlists/create
router.post("/create", createPlaylist);

// 2️⃣ Get playlists of a user
// GET /playlists/user/:userId
router.get("/user/:userId", getUserPlaylists);

// 3️⃣ Get playlist by ID
// GET /playlists/:playlistId
router.get("/:playlistId", getPlaylistById);

// 4️⃣ Update playlist
// PATCH /playlists/update/:playlistId
router.patch("/update/:playlistId", updatePlaylist);

// 5️⃣ Delete playlist
// DELETE /playlists/delete/:playlistId
router.delete("/delete/:playlistId", deletePlaylist);

// 6️⃣ Add video to playlist
// PATCH /playlists/:playlistId/add/:videoId
router.patch("/:playlistId/add/:videoId", addVideoToPlaylist);

// 7️⃣ Remove video from playlist
// PATCH /playlists/:playlistId/remove/:videoId
router.patch("/:playlistId/remove/:videoId", removeVideoFromPlaylist);

export default router;
