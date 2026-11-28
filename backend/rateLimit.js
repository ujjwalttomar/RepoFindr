//                                            backend/rateLimit.js

// Small fixed-window limiter keyed by client IP. Fine for one instance;
// use express-rate-limit with a shared store if you scale out.
export default function rateLimit({ windowMs, max, message = "too many requests" }) {
    const hits = new Map();

    setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of hits) if (now > entry.reset) hits.delete(key);
    }, windowMs).unref();

    return (req, res, next) => {
        const now = Date.now();
        let entry = hits.get(req.ip);
        if (!entry || now > entry.reset) {
            entry = { count: 0, reset: now + windowMs };
            hits.set(req.ip, entry);
        }
        entry.count += 1;
        if (entry.count > max) {
            res.set("Retry-After", String(Math.ceil((entry.reset - now) / 1000)));
            return res.status(429).json({ message });
        }
        next();
    };
}
