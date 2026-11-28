// Thin fetch wrapper: one place for the base URL, auth header, JSON, and errors.

const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export class ApiError extends Error {
    constructor(status, message, data) {
        super(message);
        this.status = status;
        this.data = data;
    }
}

// --- slow-request signal ---------------------------------------------------
// The backend is on Render's free tier, which sleeps when idle and takes
// ~30-50s to wake. We tell the UI when a request is slow so it can say so.
const slowListeners = new Set();
let slowCount = 0;
const emitSlow = () => slowListeners.forEach((fn) => fn(slowCount > 0));
export const onSlowChange = (fn) => {
    slowListeners.add(fn);
    return () => slowListeners.delete(fn);
};

let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
    unauthorizedHandler = fn;
};

export async function api(path, { method = "GET", body, token, signal, params } = {}) {
    const qs = params
        ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")).toString()
        : "";

    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    let slow = false;
    const timer = setTimeout(() => {
        slow = true;
        slowCount += 1;
        emitSlow();
    }, 5000);

    let res;
    try {
        res = await fetch(BASE + path + qs, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal,
        });
    } catch (err) {
        if (err.name === "AbortError") throw err;
        throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
    } finally {
        clearTimeout(timer);
        if (slow) {
            slowCount -= 1;
            emitSlow();
        }
    }

    let data = null;
    try {
        data = await res.json();
    } catch {
        /* non-JSON response */
    }

    if (!res.ok) {
        if (res.status === 401 && token && unauthorizedHandler) unauthorizedHandler();
        throw new ApiError(res.status, data?.message || `Request failed (${res.status})`, data);
    }
    return data;
}

export const isAbort = (err) => err?.name === "AbortError";
