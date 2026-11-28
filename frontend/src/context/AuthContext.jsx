//              RepoFindr/frontend/src/context/AuthContext.jsx

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, setUnauthorizedHandler } from "../lib/api.js";
import { AuthContext } from "./contexts.js";

const readToken = () => {
    try {
        return localStorage.getItem("token");
    } catch {
        return null;
    }
};

export function AuthProvider({ children }) {
    const [token, setToken] = useState(readToken);
    const [user, setUser] = useState(null);

    const login = useCallback((newToken, newUser = null) => {
        try {
            localStorage.setItem("token", newToken);
        } catch {
            /* session won't survive a reload, but still works */
        }
        setToken(newToken);
        setUser(newUser);
    }, []);

    const logout = useCallback(() => {
        try {
            localStorage.removeItem("token");
        } catch {
            /* ignore */
        }
        setToken(null);
        setUser(null);
    }, []);

    // An expired or revoked token anywhere in the app signs the user out
    useEffect(() => {
        setUnauthorizedHandler(logout);
        return () => setUnauthorizedHandler(null);
    }, [logout]);

    useEffect(() => {
        if (!token || user) return undefined;
        const controller = new AbortController();
        api("/user/me", { token, signal: controller.signal })
            .then((data) => setUser(data.user))
            .catch(() => {
                /* 401 is handled by the unauthorized handler; other errors keep the session */
            });
        return () => controller.abort();
    }, [token, user]);

    const value = useMemo(() => ({ token, user, login, logout }), [token, user, login, logout]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
