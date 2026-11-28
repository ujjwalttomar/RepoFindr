//                                            backend/errors.js

export class HttpError extends Error {
    constructor(status, message, extra) {
        super(message);
        this.status = status;
        this.extra = extra;
    }
}

export const notFound = (req, res) => {
    res.status(404).json({ message: `route not found: ${req.method} ${req.path}` });
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ message: err.message, ...err.extra });
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "invalid JSON body" });
    }
    if (err.name === "ValidationError") {
        const first = Object.values(err.errors)[0];
        return res.status(400).json({ message: first?.message || "validation failed" });
    }
    if (err.name === "CastError") {
        return res.status(400).json({ message: `invalid value for ${err.path}` });
    }
    if (err.code === 11000) {
        return res.status(409).json({ message: "already exists" });
    }
    console.error(err);
    // never leak internals (stack traces, driver errors) to the client
    res.status(500).json({ message: "something went wrong on the server" });
};
