// Path: index.js

// This file is the entry point of the server.
import 'dotenv/config'; // Use 'config' from 'dotenv'
import connectDB from "./src/db/index.js"; // <-- FIX: Corrected import path
import { app } from "./app.js";

// Determine the port to run the server on, defaulting to 8000 if not specified in .env
const port = process.env.PORT || 8000;
let server;

// Connect to the database and then start the server
connectDB()
    .then(() => {
        // Handle case where app fails to listen
        app.on("error", (error) => {
            console.error("Express App Error:", error);
            process.exit(1);
        });

        // Start listening on the specified port
        server = app.listen(port, () => {
            console.log(`\n⚙️ Server is running successfully at port: ${port}`);
        });

        // Setup global unhandled promise rejection handler
        process.on("unhandledRejection", (err) => {
            console.error("UNHANDLED REJECTION! 💥 Shutting down...");
            console.error(err.name, err.message);
            if (server) {
                server.close(() => {
                    process.exit(1);
                });
            } else {
                process.exit(1);
            }
        });
    })
    .catch((err) => {
        console.error("MONGO db connection failed !!! ", err);
        process.exit(1);
    });

// Setup global uncaught exception handler
process.on("uncaughtException", (err) => {
    console.error("UNCAUGHT EXCEPTION! 💥 Shutting down...");
    console.error(err.name, err.message);
    process.exit(1);
});