// Path: src/db/index.js

import mongoose from "mongoose";
import { DB_NAME } from "../../constants.js"; // Relative path to constants.js

const connectDB = async () => {
    try {
        // Connect to MongoDB using the MONGODB_URI and appending the DB_NAME
        const connectionInstance = await mongoose.connect(
            `${process.env.MONGODB_URI}/${DB_NAME}`
        );

        console.log(`\n🎉 MongoDB connected! DB HOST: ${connectionInstance.connection.host}`);
        console.log(`💾 Database Name: ${DB_NAME}`);

    } catch (error) {
        // Log the error and exit the process if connection fails
        console.error("❌ MongoDB connection failed: ", error.message);
        process.exit(1); // Exit with a failure code
    }
};

export default connectDB;