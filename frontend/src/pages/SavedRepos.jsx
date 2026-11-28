//          RepoFindr/frontend/src/pages/SavedRepos.jsx

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import RepoList, { RepoListSkeleton } from "../components/RepoList.jsx";
import { Notice, EmptyState, Page } from "../components/UI.jsx";
import { BookmarkIcon, SearchIcon, TrashIcon } from "../components/Icons.jsx";
import { useAuth, useSaved } from "../context/contexts.js";
import { api, isAbort } from "../lib/api.js";
import { timeAgo } from "../lib/format.js";
import { useTitle } from "../lib/hooks.js";

const SORTERS = {
    recent: { label: "Recently saved", fn: (a, b) => new Date(b.savedAt) - new Date(a.savedAt) },
    stars: { label: "Most stars", fn: (a, b) => (b.stars || 0) - (a.stars || 0) },
    name: { label: "Name", fn: (a, b) => (a.fullName || a.repoName).localeCompare(b.fullName || b.repoName) },
};

// Saved documents use the DB field names; RepoCard expects the search result shape
const normalize = (r) => ({
    id: r.RepoID,
    repoName: r.repoName,
    fullName: r.fullName,
    url: r.repoUrl,
    stars: r.stargazersCount,
    forks: r.forksCount,
    language: r.language,
    description: r.description,
    topics: r.topics,
    pushedAt: r.pushedAt || r.repoUpdatedAt,
    owner: {
        username: r.Owner?.username,
        avatar: r.Owner?.avatarUrl,
        profileUrl: r.Owner?.profileUrl,
    },
    savedAt: r.createdAt,
});

function SavedRepos() {
    useTitle("Saved");
    const { token } = useAuth();
    const { clearAll } = useSaved();
    const [repos, setRepos] = useState(null);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const [language, setLanguage] = useState("");
    const [sort, setSort] = useState("recent");
    const [clearing, setClearing] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        api("/savedRepos", { token, signal: controller.signal })
            .then((data) => setRepos((data.fetchedRepos || []).map(normalize)))
            .catch((err) => {
                if (!isAbort(err)) setError(err.message);
            });
        return () => controller.abort();
    }, [token]);

    const languages = useMemo(
        () => [...new Set((repos || []).map((r) => r.language).filter(Boolean))].sort(),
        [repos],
    );

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return (repos || [])
            .filter((r) => !language || r.language === language)
            .filter((r) => !needle
                || (r.fullName || r.repoName).toLowerCase().includes(needle)
                || r.description?.toLowerCase().includes(needle)
                || r.topics?.some((t) => t.includes(needle)))
            .sort(SORTERS[sort].fn);
    }, [repos, query, language, sort]);

    // drop the row once it's unsaved, no refetch needed
    function handleToggled(repo, nowSaved) {
        if (!nowSaved) setRepos((list) => list.filter((r) => r.id !== repo.id));
    }

    async function handleClearAll() {
        if (!window.confirm(`Remove all ${repos.length} saved repositories? This can't be undone.`)) return;
        setClearing(true);
        setError("");
        try {
            try {
                await api("/savedRepos", { method: "DELETE", token });
            } catch (err) {
                // older backend without the bulk endpoint: remove one by one
                if (err.status !== 404) throw err;
                await Promise.all(repos.map((r) => api(`/savedRepos/${r.id}`, { method: "DELETE", token })));
            }
            setRepos([]);
            clearAll();
        } catch (err) {
            setError(err.message);
        } finally {
            setClearing(false);
        }
    }

    return (
        <Page>
            <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                    <h1 className="text-lg font-semibold">Saved</h1>
                    <p className="text-sm text-muted">
                        {repos === null ? "Loading…" : `${repos.length} ${repos.length === 1 ? "repository" : "repositories"}`}
                    </p>
                </div>
                {repos?.length > 0 && (
                    <button type="button" onClick={handleClearAll} disabled={clearing} className="btn btn-danger">
                        <TrashIcon /> {clearing ? "Clearing…" : "Clear all"}
                    </button>
                )}
            </div>

            {error && <div className="mb-4"><Notice onDismiss={() => setError("")}>{error}</Notice></div>}

            {repos === null && !error && <RepoListSkeleton rows={4} />}

            {repos?.length === 0 && (
                <EmptyState
                    icon={BookmarkIcon}
                    title="Nothing saved yet"
                    action={<Link to="/" className="btn btn-primary"><SearchIcon /> Find repositories</Link>}
                >
                    Use the Save button on any search result to keep it here.
                </EmptyState>
            )}

            {repos?.length > 0 && (
                <>
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row">
                        <div className="relative flex-1">
                            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                            <input type="search" className="input pl-9" placeholder="Filter saved repositories"
                                value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Filter saved repositories" />
                        </div>
                        <div className="flex gap-2">
                            <select className="input sm:w-40" value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language">
                                <option value="">All languages</option>
                                {languages.map((l) => <option key={l} value={l}>{l}</option>)}
                            </select>
                            <select className="input sm:w-44" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                                {Object.entries(SORTERS).map(([k, { label }]) => <option key={k} value={k}>{label}</option>)}
                            </select>
                        </div>
                    </div>

                    {visible.length === 0 ? (
                        <EmptyState title="No saved repositories match">Try a different filter.</EmptyState>
                    ) : (
                        <RepoList
                            repos={visible}
                            onToggled={handleToggled}
                            renderMeta={(repo) => repo.savedAt && <span>saved {timeAgo(repo.savedAt)}</span>}
                        />
                    )}
                </>
            )}
        </Page>
    );
}

export default SavedRepos;
