//                                            backend/github.js

import axios from "axios";
import { HttpError } from "./errors.js";

const github = axios.create({
    baseURL: "https://api.github.com",
    timeout: 10000,
    headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "RepoFindr",
        ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
});

// GitHub's search API never returns anything past the 1000th result
export const GITHUB_RESULT_LIMIT = 1000;

// Short-lived cache: infinite scroll and repeat searches would otherwise
// burn through the search rate limit (10/min without a token, 30/min with).
const CACHE_TTL_MS = 2 * 60 * 1000;
const CACHE_MAX = 300;
const cache = new Map();

const toHttpError = (error) => {
    const status = error.response?.status;
    const ghMessage = error.response?.data?.message || "";
    const headers = error.response?.headers || {};

    if ((status === 403 || status === 429) && (headers["x-ratelimit-remaining"] === "0" || /rate limit/i.test(ghMessage))) {
        const reset = Number(headers["x-ratelimit-reset"]);
        const seconds = reset ? Math.max(1, Math.ceil(reset - Date.now() / 1000)) : 60;
        return new HttpError(429, `GitHub's rate limit was hit. Try again in ${seconds}s.`, { retryAfter: seconds });
    }
    if (status === 401) {
        console.error("GitHub rejected GITHUB_TOKEN; check the environment variable");
        return new HttpError(502, "GitHub authentication failed on the server");
    }
    if (status === 422) {
        return new HttpError(400, error.response.data?.errors?.[0]?.message || "GitHub couldn't process that search");
    }
    if (error.code === "ECONNABORTED") return new HttpError(504, "GitHub took too long to respond");

    console.error("GitHub API error:", status, ghMessage || error.message);
    return new HttpError(502, "couldn't reach GitHub, try again");
};

export async function searchGithub(params) {
    const key = JSON.stringify(params);
    const hit = cache.get(key);
    if (hit && hit.expires > Date.now()) return hit.value;

    try {
        const { data } = await github.get("/search/repositories", { params });
        if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
        cache.set(key, { value: data, expires: Date.now() + CACHE_TTL_MS });
        return data;
    } catch (error) {
        throw toHttpError(error);
    }
}

// Shape used by the frontend (kept identical to the original API, plus a few extra fields)
export const mapRepo = (repo) => ({
    id: repo.id,
    repoName: repo.name,
    fullName: repo.full_name,
    url: repo.html_url,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language,
    description: repo.description,
    topics: repo.topics || [],
    license: repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : null,
    homepage: repo.homepage || null,
    archived: repo.archived,
    createdAt: repo.created_at,
    pushedAt: repo.pushed_at,
    updatedAt: repo.updated_at,
    owner: {
        username: repo.owner.login,
        avatar: repo.owner.avatar_url,
        profileUrl: repo.owner.html_url,
    },
});
