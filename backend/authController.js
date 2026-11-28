//                                           backend/authController.js

import jwt from "jsonwebtoken";
import { User } from "./models.js";
import { HttpError } from "./errors.js";

const USERNAME_RE = /^[a-z0-9_-]{3,32}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;

const str = (v) => (typeof v === "string" ? v.trim() : "");
const signToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const getMe = async (req, res) => {
    const user = await User.findById(req.user.userId);
    if (!user) throw new HttpError(401, "account no longer exists");
    res.json({ user: user.toPublic(), message: "user fetched successfully" });
};

export const registerUser = async (req, res) => {
    const username = str(req.body?.username).toLowerCase();
    const email = str(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!username || !email || !password) {
        throw new HttpError(400, "username, email and password are required");
    }
    if (!USERNAME_RE.test(username)) {
        throw new HttpError(400, "username must be 3–32 characters: letters, numbers, _ or -");
    }
    if (!EMAIL_RE.test(email)) throw new HttpError(400, "enter a valid email address");
    if (password.length < MIN_PASSWORD) {
        throw new HttpError(400, `password must be at least ${MIN_PASSWORD} characters`);
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] }).lean();
    if (existing) {
        const field = existing.email === email ? "email" : "username";
        throw new HttpError(409, `an account with that ${field} already exists`);
    }

    const user = await User.create({ username, email, password });

    // Returning a token lets the client sign the user straight in after registering
    res.status(201).json({
        message: "user created successfully",
        token: signToken(user._id),
        user: user.toPublic(),
    });
};

export const loginUser = async (req, res) => {
    const identifier = str(req.body?.identifier).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!identifier) throw new HttpError(400, "email or username is required");
    if (!password) throw new HttpError(400, "password is required");

    const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] });

    // Same message either way, so the endpoint doesn't reveal which accounts exist
    if (!user || !(await user.comparePassword(password))) {
        throw new HttpError(401, "incorrect email/username or password");
    }

    res.json({
        message: "user logged in successfully",
        token: signToken(user._id),
        user: user.toPublic(),
    });
};

export const logoutUser = async (req, res) => {
    // JWTs are stateless; the client drops the token.
    res.json({ message: "logged out successfully" });
};

export const editProfile = async (req, res) => {
    // Always the logged-in user. The :userId in the URL is ignored on purpose:
    // trusting it let any logged-in user edit someone else's profile.
    const user = await User.findById(req.user.userId);
    if (!user) throw new HttpError(404, "user not found");

    const email = str(req.body?.email).toLowerCase();
    if (email && email !== user.email) {
        if (!EMAIL_RE.test(email)) throw new HttpError(400, "enter a valid email address");
        const taken = await User.exists({ email, _id: { $ne: user._id } });
        if (taken) throw new HttpError(409, "an account with that email already exists");
        user.email = email;
        await user.save();
    }

    res.json({ message: "profile updated successfully", user: user.toPublic() });
};

export const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};

    if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD) {
        throw new HttpError(400, `new password must be at least ${MIN_PASSWORD} characters`);
    }
    if (typeof currentPassword !== "string" || !currentPassword) {
        throw new HttpError(400, "current password is required");
    }

    // (Previously read req.user._id, which is never set, so this always 404'd.)
    const user = await User.findById(req.user.userId);
    if (!user) throw new HttpError(404, "user not found");

    if (!(await user.comparePassword(currentPassword))) {
        throw new HttpError(401, "current password is incorrect");
    }
    if (await user.comparePassword(newPassword)) {
        throw new HttpError(400, "new password should be different from the current one");
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: "password updated" });
};
