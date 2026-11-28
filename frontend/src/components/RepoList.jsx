import RepoCard from "./RepoCard.jsx";

export function RepoListSkeleton({ rows = 6 }) {
    return (
        <ul className="panel divide-y divide-line" aria-busy="true" aria-label="Loading">
            {Array.from({ length: rows }, (_, i) => (
                <li key={i} className="flex gap-4 px-4 py-4 sm:px-5">
                    <div className="skeleton h-8 w-8 shrink-0" />
                    <div className="flex-1 space-y-2">
                        <div className="skeleton h-4 w-1/3" />
                        <div className="skeleton h-3 w-4/5" />
                        <div className="skeleton h-3 w-1/2" />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default function RepoList({ repos, onToggled, renderMeta }) {
    return (
        <ul className="panel divide-y divide-line">
            {repos.map((repo) => (
                <RepoCard key={repo.id} repo={repo} onToggled={onToggled} meta={renderMeta?.(repo)} />
            ))}
        </ul>
    );
}

// Sentinel + status line under an infinitely scrolling list
export function ListFooter({ sentinelRef, loading, hasMore, error, onRetry, count }) {
    return (
        <div ref={sentinelRef} className="py-6 text-center text-sm text-muted">
            {loading && <span className="inline-block animate-pulse">Loading more…</span>}
            {!loading && error && (
                <span>
                    {error}{" "}
                    <button type="button" className="text-accent hover:underline" onClick={onRetry}>Retry</button>
                </span>
            )}
            {!loading && !error && !hasMore && count > 0 && <span className="text-faint">End of results</span>}
        </div>
    );
}
