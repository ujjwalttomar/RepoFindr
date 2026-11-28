//              RepoFindr/frontend/src/context/SavedContext.jsx

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { api } from "../lib/api.js";
import { SavedContext, useAuth } from "./contexts.js";

// One list of saved repo ids for the whole app, so every page shows the same
// saved state without each card or page re-fetching it.
export function SavedProvider({ children }) {
    const { token } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [ids, setIds] = useState(() => new Set());
    const [pending, setPending] = useState(() => new Set());
    const [error, setError] = useState("");
    const [loadedFor, setLoadedFor] = useState(null);

    if (!token && loadedFor !== null) {
        // signed out: forget the previous user's list
        setLoadedFor(null);
        setIds(new Set());
    }

    useEffect(() => {
        if (!token) return undefined;
        const controller = new AbortController();
        api("/savedRepos", { token, signal: controller.signal })
            .then((data) => {
                setIds(new Set((data.fetchedRepos || []).map((r) => String(r.RepoID))));
                setLoadedFor(token);
            })
            .catch(() => {});
        return () => controller.abort();
    }, [token]);

    const update = (setter, id, on) => setter((prev) => {
        const next = new Set(prev);
        if (on) next.add(id);
        else next.delete(id);
        return next;
    });

    const toggle = useCallback(async (repo) => {
        if (!token) {
            navigate("/login", { state: { from: location.pathname + location.search } });
            return null;
        }
        const id = String(repo.id);
        const wasSaved = ids.has(id);
        setError("");
        update(setPending, id, true);
        update(setIds, id, !wasSaved); // optimistic

        try {
            if (wasSaved) {
                await api(`/savedRepos/${id}`, { method: "DELETE", token });
            } else {
                await api("/repo/save", {
                    method: "POST",
                    token,
                    body: {
                        id: repo.id,
                        repoName: repo.repoName,
                        fullName: repo.fullName,
                        url: repo.url,
                        stars: repo.stars,
                        forks: repo.forks,
                        language: repo.language,
                        description: repo.description,
                        topics: repo.topics,
                        updatedAt: repo.updatedAt,
                        pushedAt: repo.pushedAt,
                        owner: repo.owner,
                    },
                });
            }
            return !wasSaved;
        } catch (err) {
            // 404 on delete means it's already gone, which is what we wanted
            if (wasSaved && err.status === 404) return false;
            update(setIds, id, wasSaved);
            setError(err.message || "Couldn't update your saved list");
            return wasSaved;
        } finally {
            update(setPending, id, false);
        }
    }, [token, ids, navigate, location]);

    const value = useMemo(() => ({
        isSaved: (id) => ids.has(String(id)),
        isPending: (id) => pending.has(String(id)),
        count: ids.size,
        toggle,
        clearAll: () => setIds(new Set()),
        error,
        dismissError: () => setError(""),
    }), [ids, pending, toggle, error]);

    return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}
