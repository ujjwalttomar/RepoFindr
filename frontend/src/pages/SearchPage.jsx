//          RepoFindr/frontend/src/pages/SearchPage.jsx

import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import RepoList, { RepoListSkeleton, ListFooter } from "../components/RepoList.jsx";
import { Notice, EmptyState, Page } from "../components/UI.jsx";
import { SearchIcon, SlidersIcon, XIcon } from "../components/Icons.jsx";
import { LANGUAGES } from "../lib/languages.js";
import { usePagedRepos } from "../lib/usePagedRepos.js";
import { useInfiniteScroll, useSlashFocus, useTitle } from "../lib/hooks.js";

const FILTER_KEYS = ["language", "stars", "forks", "lastUpdated"];
const SORTS = [
    ["stars", "Stars"],
    ["forks", "Forks"],
    ["updated", "Recently updated"],
    ["best-match", "Best match"],
];
const EXAMPLES = ["static site generator", "terminal file manager", "react state", "rust http client", "self-hosted analytics"];

const readParams = (sp) => ({
    topic: sp.get("topic") || "",
    language: sp.get("language") || "",
    stars: sp.get("stars") || "",
    forks: sp.get("forks") || "",
    lastUpdated: sp.get("lastUpdated") || "",
    sort: sp.get("sort") || "stars",
    order: sp.get("order") || "desc",
});

function SearchPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const current = readParams(searchParams);
    const activeFilters = FILTER_KEYS.filter((k) => current[k]).length;
    const hasQuery = Boolean(current.topic || activeFilters);

    // text inputs are edited as a draft and applied on submit
    const [draft, setDraft] = useState(current);
    const [draftFor, setDraftFor] = useState(searchParams.toString());
    if (draftFor !== searchParams.toString()) {
        // URL changed (back/forward, example click): reset the form to match
        setDraftFor(searchParams.toString());
        setDraft(current);
    }
    const [filtersOpen, setFiltersOpen] = useState(activeFilters > 0);

    const inputRef = useRef(null);
    useSlashFocus(inputRef);
    useTitle(current.topic ? `“${current.topic}”` : "Search");

    const apiParams = { ...current };
    if (apiParams.sort === "best-match") {
        delete apiParams.sort;
        delete apiParams.order;
    }
    const list = usePagedRepos("/search-repo", apiParams, hasQuery);
    const sentinelRef = useInfiniteScroll(list.loadMore, list.loaded && list.hasMore && !list.moreError);

    function apply(next) {
        const merged = { ...current, ...next };
        const sp = new URLSearchParams();
        for (const [k, v] of Object.entries(merged)) {
            const value = String(v ?? "").trim();
            if (!value) continue;
            if ((k === "sort" && value === "stars") || (k === "order" && value === "desc")) continue;
            sp.set(k, value);
        }
        setSearchParams(sp);
    }

    function handleSubmit(e) {
        e.preventDefault();
        apply({
            topic: draft.topic,
            language: draft.language,
            stars: draft.stars,
            forks: draft.forks,
            lastUpdated: draft.lastUpdated,
        });
    }

    const set = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }));

    return (
        <Page>
            <form onSubmit={handleSubmit} role="search" className="space-y-3">
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                        <input
                            ref={inputRef}
                            type="search"
                            value={draft.topic}
                            onChange={set("topic")}
                            placeholder="Search repositories by name, description or topic"
                            aria-label="Search repositories"
                            className="input py-2 pl-9 pr-9 text-[15px]"
                        />
                        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 font-mono text-[11px] text-faint sm:block">/</kbd>
                    </div>
                    <button
                        type="button"
                        className="btn btn-secondary px-2.5"
                        onClick={() => setFiltersOpen((o) => !o)}
                        aria-expanded={filtersOpen}
                        aria-controls="search-filters"
                        title="Filters"
                    >
                        <SlidersIcon />
                        <span className="hidden sm:inline">Filters</span>
                        {activeFilters > 0 && <span className="font-mono text-xs text-accent">{activeFilters}</span>}
                    </button>
                    <button type="submit" className="btn btn-primary px-4">Search</button>
                </div>

                {filtersOpen && (
                    <div id="search-filters" className="panel grid grid-cols-2 gap-3 p-3 sm:grid-cols-4">
                        <div>
                            <label htmlFor="f-language" className="label">Language</label>
                            <input id="f-language" list="languages" className="input" placeholder="Any"
                                value={draft.language} onChange={set("language")} />
                            <datalist id="languages">
                                {LANGUAGES.map((l) => <option key={l} value={l} />)}
                            </datalist>
                        </div>
                        <div>
                            <label htmlFor="f-stars" className="label">Min stars</label>
                            <input id="f-stars" type="number" min="0" inputMode="numeric" className="input" placeholder="Any"
                                value={draft.stars} onChange={set("stars")} />
                        </div>
                        <div>
                            <label htmlFor="f-forks" className="label">Min forks</label>
                            <input id="f-forks" type="number" min="0" inputMode="numeric" className="input" placeholder="Any"
                                value={draft.forks} onChange={set("forks")} />
                        </div>
                        <div>
                            <label htmlFor="f-updated" className="label">Pushed after</label>
                            <input id="f-updated" type="date" className="input" max={new Date().toISOString().slice(0, 10)}
                                value={draft.lastUpdated} onChange={set("lastUpdated")} />
                        </div>
                        {activeFilters > 0 && (
                            <div className="col-span-full">
                                <button type="button" className="btn btn-ghost -ml-2 px-2 text-xs"
                                    onClick={() => apply({ language: "", stars: "", forks: "", lastUpdated: "" })}>
                                    <XIcon className="h-3.5 w-3.5" /> Clear filters
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </form>

            <div className="pt-6">
                {!hasQuery && (
                    <div className="panel px-5 py-6">
                        <p className="text-sm text-muted">
                            Search GitHub repositories and save the ones worth coming back to. A few to try:
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {EXAMPLES.map((ex) => (
                                <button key={ex} type="button" className="btn btn-secondary font-mono text-xs"
                                    onClick={() => apply({ topic: ex })}>
                                    {ex}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {hasQuery && list.error && (
                    <Notice>
                        {list.error}{" "}
                        <button type="button" className="underline" onClick={list.retry}>Try again</button>
                    </Notice>
                )}

                {hasQuery && list.loading && <RepoListSkeleton />}

                {hasQuery && list.loaded && (
                    <>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-muted">
                                <span className="font-mono text-ink">{list.total.toLocaleString()}</span>{" "}
                                {list.total === 1 ? "repository" : "repositories"}
                            </p>
                            <div className="flex items-center gap-2 text-sm">
                                <label htmlFor="sort" className="text-muted">Sort</label>
                                <select id="sort" className="input w-auto py-1" value={current.sort}
                                    onChange={(e) => apply({ sort: e.target.value })}>
                                    {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                                </select>
                                {current.sort !== "best-match" && (
                                    <button type="button" className="btn btn-secondary px-2 py-1 font-mono text-xs"
                                        onClick={() => apply({ order: current.order === "desc" ? "asc" : "desc" })}
                                        title={current.order === "desc" ? "Highest first" : "Lowest first"}>
                                        {current.order === "desc" ? "↓ desc" : "↑ asc"}
                                    </button>
                                )}
                            </div>
                        </div>

                        {list.repos.length === 0 ? (
                            <EmptyState icon={SearchIcon} title="No matches">
                                Try fewer words or loosen the filters.
                            </EmptyState>
                        ) : (
                            <>
                                <RepoList repos={list.repos} />
                                <ListFooter
                                    sentinelRef={sentinelRef}
                                    loading={list.loadingMore}
                                    hasMore={list.hasMore}
                                    error={list.moreError}
                                    onRetry={list.retryMore}
                                    count={list.repos.length}
                                />
                                {!list.hasMore && list.total > 1000 && (
                                    <p className="-mt-4 text-center text-xs text-faint">
                                        GitHub only returns the first 1,000 results. Add filters to narrow it down.
                                    </p>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </Page>
    );
}

export default SearchPage;
