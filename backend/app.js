// Path: app.js

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser"; // Added explicit import for clarity

const app = express();

// CORS Configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN, // Uses the value from .env, e.g., "*"
    credentials: true,
}));

// Data handling middleware
// 1. JSON data: Limit size to 16kb
app.use(express.json({ limit: "16kb" }));

// 2. URL-encoded data: For form submissions. Extended set to true for complex objects.
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// 3. Static files: To serve files like images, CSS, etc. from the 'public' folder
app.use(express.static("public"));

// 4. Cookie parsing middleware: To securely read and write cookies
app.use(cookieParser());

// Export the app instance

import userRoutes from "./src/routes/user.routes.js"
import videoRouter from "./src/routes/video.routes.js"
import subscriptionRouter from "./src/routes/subscription.routes.js"
import tweetRouter from "./src/routes/tweet.routes.js"
import playlistRouter from "./src/routes/playlist.routes.js"
import commentRouter from "./src/routes/comment.routes.js"
import likeRouter from "./src/routes/like.routes.js"
import { ApiError } from "./src/utils/ApiError.js"

app.use("/api/v1/users",userRoutes)
app.use("/api/v1/videos",videoRouter)
app.use("/api/v1/subscriptions",subscriptionRouter)
app.use("/api/v1/tweets",tweetRouter)
app.use("/api/v1/playlists", playlistRouter);
app.use("/api/v1/comments", commentRouter);
app.use("/api/v1/likes", likeRouter);

// Global error handler — handles ApiError instances and falls back to a generic 500
app.use((err, req, res, next) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode || 500).json({
            statusCode: err.statusCode || 500,
            success: false,
            message: err.message,
            errors: err.errors || []
        });
    }

    // Unknown/unhandled errors
    console.error(err);
    return res.status(500).json({
        statusCode: 500,
        success: false,
        message: "Internal Server Error"
    });
});

export { app };