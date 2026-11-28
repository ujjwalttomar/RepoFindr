//                                            backend/db.js

import mongoose from "mongoose";

const connectToDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_DB);
        console.log("Database connected");
    } catch (error) {
        // Don't start a server that can't reach its database: every request would hang and fail.
        // Exiting makes Render show the failure and retry.
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }

    mongoose.connection.on("error", (err) => console.error("MongoDB error:", err.message));
    mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
};

export default connectToDB;
