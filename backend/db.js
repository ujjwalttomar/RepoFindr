//                                            backend/db.js

import mongoose from "mongoose";

const RETRY_MS = 30 * 1000;

// Search and trending don't need the database, so the server stays up when it's
// unreachable. Routes that do need it are guarded by requireDb (503 until connected),
// and we keep retrying in the background.
const connectToDB = async () => {
    mongoose.connection.on("connected", () => console.log("Database connected"));
    mongoose.connection.on("disconnected", () => console.warn("Database disconnected"));
    mongoose.connection.on("error", (err) => console.error("Database error:", err.message));

    const attempt = async () => {
        try {
            await mongoose.connect(process.env.MONGO_DB, { serverSelectionTimeoutMS: 10000 });
        } catch (error) {
            console.error(`Database connection failed: ${error.message}. Retrying in ${RETRY_MS / 1000}s`);
            setTimeout(attempt, RETRY_MS);
        }
    };
    attempt();
};

export const isDbConnected = () => mongoose.connection.readyState === 1;

export const requireDb = (req, res, next) => {
    if (isDbConnected()) return next();
    res.status(503).json({ message: "database is unavailable right now, try again later" });
};

export default connectToDB;
