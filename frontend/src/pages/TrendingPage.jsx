//                 RepoFindr/frontend/src/pages/TrendingPage.jsx

import { useSearchParams } from "react-router-dom";
import RepoList, { RepoListSkeleton, ListFooter } from "../components/RepoList.jsx";
import { Notice, EmptyState, Page } from "../components/UI.jsx";
import { TrendIcon } from "../components/Icons.jsx";
import { LANGUAGES } from "../lib/languages.js";
import { usePagedRepos } from "../lib/usePagedRepos.js";
import { useInfiniteScroll, useTitle } from "../lib/hooks.js";

const RANGES = [
    ["daily", "Today"],
    ["weekly", "This week"],
    ["monthly", "This month"],
];

function TrendingPage() {
    useTitle("Trending");
    const [searchParams, setSearchParams] = useSearchParams();
    const since = searchParams.get("since") || "weekly";
    const language = searchParams.get("language") || "";

    const list = usePagedRepos("/fetch-trending-repos", { since, language }, true);
    const sentinelRef = useInfiniteScroll(list.loadMore, list.loaded && list.hasMore && !list.moreError);

    function set(key, value) {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        setSearchParams(next, { replace: true });
    }

    return (
        <Page>
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-lg font-semibold">Trending</h1>
                    <p className="text-sm text-muted">New repositories gaining the most stars.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-md border border-line bg-surface p-0.5" role="tablist" aria-label="Time range">
                        {RANGES.map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                role="tab"
                                aria-selected={since === value}
                                onClick={() => set("since", value === "weekly" ? "" : value)}
                                className={`rounded px-2.5 py-1 text-sm transition-colors ${
                                    since === value ? "bg-sunken font-medium text-ink" : "text-muted hover:text-ink"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <select className="input w-auto" value={language} onChange={(e) => set("language", e.target.value)} aria-label="Language">
                        <option value="">All languages</option>
                        {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                </div>
            </div>

            {list.error && (
                <Notice>
                    {list.error}{" "}
                    <button type="button" className="underline" onClick={list.retry}>Try again</button>
                </Notice>
            )}

            {list.loading && <RepoListSkeleton />}

            {list.loaded && (list.repos.length === 0 ? (
                <EmptyState icon={TrendIcon} title="Nothing here yet">
                    No new repositories match this time range and language.
                </EmptyState>
            ) : (
                <>
                    <RepoList
                        repos={list.repos}
                        renderMeta={(repo) => repo.createdAt && (
                            <span>created {new Date(repo.createdAt).toLocaleDateString()}</span>
                        )}
                    />
                    <ListFooter
                        sentinelRef={sentinelRef}
                        loading={list.loadingMore}
                        hasMore={list.hasMore}
                        error={list.moreError}
                        onRetry={list.retryMore}
                        count={list.repos.length}
                    />
                </>
            ))}
        </Page>
    );
}

export default TrendingPage;
