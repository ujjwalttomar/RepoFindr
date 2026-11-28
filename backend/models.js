//                                                    backend/models.js

import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
}, { timestamps: true });

userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

// Mongoose 9: async pre hooks don't receive next(); throwing rejects the save.
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

userSchema.methods.toPublic = function () {
    return { _id: this._id, username: this.username, email: this.email };
};

const savedRepoSchema = new mongoose.Schema({
    RepoID: {
        type: String,
        required: true,
    },
    repoUrl: {
        type: String,
        required: true,
    },
    repoName: {
        type: String,
        required: true,
    },
    fullName: String,
    description: String,
    language: String,
    topics: [String],
    Owner: {
        username: { type: String, required: true },
        avatarUrl: String,
        profileUrl: String,
    },
    // The repo's own dates. (The old schema called this `updatedAt`, which clashed
    // with Mongoose's timestamps, so the repo date got overwritten with the save time.)
    repoUpdatedAt: Date,
    pushedAt: Date,
    savedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    forksCount: { type: Number, default: 0 },
    stargazersCount: { type: Number, default: 0 },
}, { timestamps: true });

savedRepoSchema.index({ savedBy: 1, RepoID: 1 });
savedRepoSchema.index({ savedBy: 1, createdAt: -1 });

export const User = mongoose.model("User", userSchema);
export const SavedRepo = mongoose.model("SavedRepo", savedRepoSchema);
