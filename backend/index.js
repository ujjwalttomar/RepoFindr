//                                                           backend/index.js

import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { registerUser, loginUser, changePassword, logoutUser, editProfile, getMe } from "./authController.js";
import { searchRepos, fetchTrendingRepos, saveRepo, fetchAllSavedRepos, unsaveRepo, clearSavedRepos } from "./repoController.js";
import { authenticate } from "./authMiddleware.js";
import { notFound, errorHandler } from "./errors.js";
import rateLimit from "./rateLimit.js";
import connectToDB from "./db.js";

for (const key of ["MONGO_DB", "JWT_SECRET"]) {
    if (!process.env[key]) {
        console.error(`Missing required environment variable: ${key}`);
        process.exit(1);
    }
}
if (!process.env.GITHUB_TOKEN) {
    console.warn("GITHUB_TOKEN is not set: GitHub allows only 10 searches/minute per IP, shared with other apps on the host.");
}

const app = express();

// Render sits behind a proxy; this makes req.ip the real client IP (used by the rate limiter)
app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 1));
app.disable("x-powered-by");

// CLIENT_URL can be a comma-separated list. Unset = allow any origin
// (fine here: auth is a bearer token in a header, not a cookie).
const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.use(cors(allowedOrigins.length
    ? { origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }
    : {}));
app.use(express.json({ limit: "100kb" }));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: "Too many attempts. Please wait a few minutes and try again.",
});

app.get("/", (req, res) => res.json({ message: "RepoFindr API is running" }));
app.get("/health", (req, res) => res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    githubToken: Boolean(process.env.GITHUB_TOKEN),
}));

//  auth routes
app.get("/user/me", authenticate, getMe);
app.post("/register", authLimiter, registerUser);
app.post("/login", authLimiter, loginUser);
// :userId is kept in the paths for compatibility, but the controllers only ever act on the logged-in user
app.post("/user/:userId/change-password", authenticate, authLimiter, changePassword);
app.post("/user/:userId/logout", authenticate, logoutUser);
app.put("/user/:userId/edit-profile", authenticate, editProfile);

// repo routes
app.get("/search-repo", searchRepos);
app.get("/fetch-trending-repos", fetchTrendingRepos);
app.post("/repo/save", authenticate, saveRepo);
app.get("/savedRepos", authenticate, fetchAllSavedRepos);
app.delete("/savedRepos", authenticate, clearSavedRepos);
app.delete("/savedRepos/:repoId", authenticate, unsaveRepo);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

connectToDB().then(() => {
    app.listen(PORT, () => {
        console.log(`server is running on port ${PORT}`);
    });
});
