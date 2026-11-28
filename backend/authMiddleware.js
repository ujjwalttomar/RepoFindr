//                                      backend/authMiddleware.js

import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || "").split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
        return res.status(401).json({ message: "no token provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded?.userId) throw new Error("malformed token");
        req.user = { userId: decoded.userId };
        next();
    } catch (error) {
        const message = error.name === "TokenExpiredError"
            ? "session expired, please sign in again"
            : "invalid token";
        return res.status(401).json({ message });
    }
};
