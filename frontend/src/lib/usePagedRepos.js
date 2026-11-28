import { useCallback, useEffect, useRef, useState } from "react";
import { api, isAbort } from "./api.js";
import { readSession, writeSession } from "./session.js";

const PER_PAGE = 30;
const MAX_CACHED = 300; // don't stuff huge lists into sessionStorage

// Loads page 1 of a repo list endpoint, then more pages on demand (infinite scroll).
// Results are cached per query in sessionStorage, so going back to a search is instant.
export function usePagedRepos(path, params, enabled) {
    const key = `paged:${path}?${new URLSearchParams(params).toString()}`;

    const [data, setData] = useState(() => readSession(key));
    const [dataKey, setDataKey] = useState(key);
    const [error, setError] = useState("");
    const [loadingMore, setLoadingMore] = useState(false);
    const [moreError, setMoreError] = useState("");
    const latestKey = useRef(key);

    // Query changed: switch to that query's cached results (or none) during render
    if (dataKey !== key) {
        setDataKey(key);
        setData(readSession(key));
        setError("");
        setMoreError("");
        setLoadingMore(false);
    }

    useEffect(() => {
        latestKey.current = key;
    });

    const needsFetch = enabled && !data && !error;

    useEffect(() => {
        if (!needsFetch) return undefined;
        const controller = new AbortController();
        api(path, { params: { ...params, page: 1 }, signal: controller.signal })
            .then((res) => {
                const next = {
                    repos: res.repositories || [],
                    total: res.total ?? 0,
                    page: 1,
                    hasMore: res.hasMore ?? (res.count === PER_PAGE),
                };
                writeSession(key, next);
                setData(next);
            })
            .catch((err) => {
                if (!isAbort(err)) setError(err.message);
            });
        return () => controller.abort();
        // `key` encodes path + params
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, needsFetch]);

    const loadMore = useCallback(async () => {
        if (!data?.hasMore || loadingMore || moreError) return;
        const requestKey = key;
        setLoadingMore(true);
        try {
            const res = await api(path, { params: { ...params, page: data.page + 1 } });
            if (latestKey.current !== requestKey) return;
            setData((prev) => {
                const seen = new Set(prev.repos.map((r) => r.id));
                const next = {
                    ...prev,
                    repos: [...prev.repos, ...(res.repositories || []).filter((r) => !seen.has(r.id))],
                    page: prev.page + 1,
                    hasMore: res.hasMore ?? (res.count === PER_PAGE),
                };
                if (next.repos.length <= MAX_CACHED) writeSession(requestKey, next);
                return next;
            });
        } catch (err) {
            if (latestKey.current === requestKey) setMoreError(err.message);
        } finally {
            if (latestKey.current === requestKey) setLoadingMore(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, data, loadingMore, moreError]);

    return {
        repos: data?.repos ?? [],
        total: data?.total ?? 0,
        hasMore: Boolean(data?.hasMore),
        loaded: Boolean(data),
        loading: needsFetch,
        error,
        retry: () => setError(""),
        loadMore,
        loadingMore,
        moreError,
        retryMore: () => setMoreError(""),
    };
}
