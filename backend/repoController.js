//                                                    backend/repoController.js

import { SavedRepo } from "./models.js";
import { HttpError } from "./errors.js";
import { searchGithub, mapRepo, GITHUB_RESULT_LIMIT } from "./github.js";

const PER_PAGE = 30;
const MAX_PAGE = Math.floor(GITHUB_RESULT_LIMIT / PER_PAGE);
const SORTS = new Set(["stars", "forks", "updated", "help-wanted-issues"]);
const LANGUAGE_RE = /^[\w+#.\- ]{1,40}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const toPage = (value) => {
    const n = parseInt(value, 10);
    return Number.isNaN(n) || n < 1 ? 1 : n;
};

const toMin = (value, name) => {
    if (value === undefined || value === "") return null;
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0) throw new HttpError(400, `${name} must be a whole number`);
    return n;
};

const languageQualifier = (language) => {
    const lang = String(language || "").trim();
    if (!lang) return "";
    if (!LANGUAGE_RE.test(lang)) throw new HttpError(400, "invalid language");
    return ` language:${lang.includes(" ") ? `"${lang}"` : lang}`;
};

// Runs a search page and returns the response shape the frontend expects
async function pagedSearch(q, page, extraParams = {}) {
    if (page > MAX_PAGE) {
        return { total: 0, count: 0, page, hasMore: false, repositories: [] };
    }
    const data = await searchGithub({ q, page, per_page: PER_PAGE, ...extraParams });
    const reachable = Math.min(data.total_count, GITHUB_RESULT_LIMIT);
    return {
        total: data.total_count,
        count: data.items.length,
        page,
        hasMore: page * PER_PAGE < reachable && data.items.length === PER_PAGE,
        repositories: data.items.map(mapRepo),
    };
}

export const searchRepos = async (req, res) => {
    const { topic, language, stars, forks, lastUpdated, sort, order } = req.query;

    let query = String(topic || "").trim().slice(0, 256);
    query += languageQualifier(language);

    const minStars = toMin(stars, "stars");
    const minForks = toMin(forks, "forks");
    if (minStars !== null) query += ` stars:>=${minStars}`;
    if (minForks !== null) query += ` forks:>=${minForks}`;

    if (lastUpdated) {
        if (!DATE_RE.test(lastUpdated)) throw new HttpError(400, "lastUpdated must be a date (YYYY-MM-DD)");
        query += ` pushed:>${lastUpdated}`;
    }

    query = query.trim();
    if (!query) throw new HttpError(400, "type something to search, or pick a filter");

    const params = {};
    // anything else (incl. the old "pushed" option, which GitHub doesn't support) = best match
    if (SORTS.has(sort)) {
        params.sort = sort;
        params.order = order === "asc" ? "asc" : "desc";
    }

    res.json(await pagedSearch(query, toPage(req.query.page), params));
};

const SINCE_DAYS = { daily: 1, weekly: 7, monthly: 30 };

export const fetchTrendingRepos = async (req, res) => {
    const since = SINCE_DAYS[req.query.since] ? req.query.since : "weekly";

    const date = new Date();
    date.setUTCDate(date.getUTCDate() - SINCE_DAYS[since]);
    const dateString = date.toISOString().split("T")[0];

    // "created" (not "pushed") so the list shows new projects gaining stars,
    // rather than the same giant repos that happened to get a commit this week
    const query = `created:>${dateString}${languageQualifier(req.query.language)}`;

    const result = await pagedSearch(query, toPage(req.query.page), { sort: "stars", order: "desc" });
    res.json({ ...result, since });
};

const optionalString = (v, max = 2000) => (typeof v === "string" ? v.slice(0, max) : undefined);
const optionalNumber = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const optionalDate = (v) => {
    const d = v ? new Date(v) : null;
    return d && !Number.isNaN(d.getTime()) ? d : undefined;
};

export const saveRepo = async (req, res) => {
    const body = req.body || {};
    const id = String(body.id ?? "");
    const url = optionalString(body.url, 500);

    if (!/^\d+$/.test(id)) throw new HttpError(400, "invalid repo id");
    if (!body.repoName || typeof body.repoName !== "string") throw new HttpError(400, "repoName is required");
    // Only GitHub links are stored, so the saved list can't be used to plant arbitrary URLs
    if (!url || !/^https:\/\/github\.com\//.test(url)) throw new HttpError(400, "url must be a github.com link");

    const owner = body.owner || {};
    const userID = req.user.userId;

    // Upsert = idempotent: double-clicks or two tabs can't create duplicates
    const result = await SavedRepo.findOneAndUpdate(
        { RepoID: id, savedBy: userID },
        {
            $setOnInsert: {
                RepoID: id,
                savedBy: userID,
                repoName: body.repoName.slice(0, 200),
                // accept both spellings; the old client sent `fullname`
                fullName: optionalString(body.fullName ?? body.fullname, 300),
                repoUrl: url,
                description: optionalString(body.description),
                language: optionalString(body.language, 60),
                topics: Array.isArray(body.topics) ? body.topics.filter((t) => typeof t === "string").slice(0, 20) : [],
                stargazersCount: optionalNumber(body.stars),
                forksCount: optionalNumber(body.forks),
                pushedAt: optionalDate(body.pushedAt),
                repoUpdatedAt: optionalDate(body.updatedAt),
                Owner: {
                    username: optionalString(owner.username, 100) || url.split("/")[3],
                    avatarUrl: optionalString(owner.avatar, 500),
                    profileUrl: optionalString(owner.profileUrl, 500),
                },
            },
        },
        { upsert: true, new: true, includeResultMetadata: true },
    );

    const created = !result.lastErrorObject?.updatedExisting;
    res.status(created ? 201 : 200).json({
        message: created ? "repo saved successfully" : "repo is already saved",
        alreadySaved: !created,
        newRepo: result.value,
    });
};

export const fetchAllSavedRepos = async (req, res) => {
    const fetchedRepos = await SavedRepo.find({ savedBy: req.user.userId }).sort({ createdAt: -1 }).lean();
    res.json({
        message: fetchedRepos.length ? "saved repos fetched successfully" : "no saved repos were found",
        fetchedRepos,
    });
};

export const unsaveRepo = async (req, res) => {
    const repo = await SavedRepo.findOneAndDelete({ RepoID: String(req.params.repoId), savedBy: req.user.userId });
    if (!repo) throw new HttpError(404, "repo not found in your saved list");
    res.json({ message: "repo deleted successfully" });
};

export const clearSavedRepos = async (req, res) => {
    const { deletedCount } = await SavedRepo.deleteMany({ savedBy: req.user.userId });
    res.json({ message: "saved list cleared", deletedCount });
};
