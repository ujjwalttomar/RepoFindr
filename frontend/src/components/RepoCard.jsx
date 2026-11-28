//            RepoFindr/frontend/src/components/RepoCard.jsx

import { useSaved } from "../context/contexts.js";
import { compactNumber, timeAgo, cleanDescription, hostOf } from "../lib/format.js";
import { languageColor } from "../lib/languages.js";
import { StarIcon, ForkIcon, BookmarkIcon, LinkIcon, ArchiveIcon } from "./Icons.jsx";

function RepoCard({ repo, meta, onToggled }) {
    const { isSaved, isPending, toggle } = useSaved();
    const saved = isSaved(repo.id);
    const pending = isPending(repo.id);
    const description = cleanDescription(repo.description);
    const homepageHost = repo.homepage && hostOf(repo.homepage);
    const updated = repo.pushedAt || repo.updatedAt;
    const avatar = repo.owner?.avatar;

    async function handleToggle() {
        const nowSaved = await toggle(repo);
        if (nowSaved !== null && onToggled) onToggled(repo, nowSaved);
    }

    return (
        <li className="flex gap-4 px-4 py-4 sm:px-5">
            <a href={repo.owner?.profileUrl} target="_blank" rel="noopener noreferrer" className="shrink-0" tabIndex={-1}>
                <img
                    src={avatar ? `${avatar}${avatar.includes("?") ? "&" : "?"}s=64` : undefined}
                    alt=""
                    loading="lazy"
                    className="mt-0.5 h-8 w-8 rounded-md border border-line bg-sunken"
                />
            </a>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <a href={repo.url} target="_blank" rel="noopener noreferrer"
                        className="min-w-0 break-words font-mono text-[15px] hover:underline">
                        <span className="text-muted">{repo.owner?.username}/</span>
                        <span className="font-medium text-accent">{repo.repoName}</span>
                    </a>
                    {repo.archived && (
                        <span className="inline-flex items-center gap-1 rounded border border-line px-1.5 text-[11px] text-muted">
                            <ArchiveIcon className="h-3 w-3" /> archived
                        </span>
                    )}
                </div>

                {description
                    ? <p className="mt-1 line-clamp-2 text-sm text-muted">{description}</p>
                    : <p className="mt-1 text-sm italic text-faint">No description</p>}

                {repo.topics?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {repo.topics.slice(0, 5).map((t) => <span key={t} className="chip">{t}</span>)}
                    </div>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    {repo.language && (
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: languageColor(repo.language) }} />
                            {repo.language}
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-mono" title={`${repo.stars?.toLocaleString()} stars`}>
                        <StarIcon className="h-3.5 w-3.5 text-star" /> {compactNumber(repo.stars)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono" title={`${repo.forks?.toLocaleString()} forks`}>
                        <ForkIcon className="h-3.5 w-3.5" /> {compactNumber(repo.forks)}
                    </span>
                    {repo.license && <span>{repo.license}</span>}
                    {updated && <span title={new Date(updated).toLocaleString()}>updated {timeAgo(updated)}</span>}
                    {meta}
                    {homepageHost && (
                        <a href={repo.homepage} target="_blank" rel="noopener noreferrer"
                            className="inline-flex max-w-[16rem] items-center gap-1 hover:text-accent hover:underline">
                            <LinkIcon className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{homepageHost}</span>
                        </a>
                    )}
                </div>
            </div>

            <div className="shrink-0">
                <button
                    type="button"
                    onClick={handleToggle}
                    disabled={pending}
                    aria-pressed={saved}
                    title={saved ? "Remove from saved" : "Save"}
                    className={`btn ${saved ? "border-accent/40 bg-accent-soft text-accent hover:bg-accent-soft/70" : "btn-secondary"}`}
                >
                    <BookmarkIcon filled={saved} />
                    <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
                </button>
            </div>
        </li>
    );
}

export default RepoCard;
