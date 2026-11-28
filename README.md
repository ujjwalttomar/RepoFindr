# RepoFindr

Search GitHub repositories with filters, see what's trending, and keep a saved list.

Live: https://repofindr.vercel.app/

- **frontend/**: React + Vite + Tailwind v4, deployed on Vercel
- **backend/**: Express 5 + MongoDB (Mongoose), JWT auth, deployed on Render

## Run locally

```bash
# backend
cd backend
cp .envSample .env      # fill in MONGO_DB, JWT_SECRET, GITHUB_TOKEN
npm install
npm run dev

# frontend
cd frontend
cp .envSample .env      # VITE_API_URL=http://localhost:3000
npm install
npm run dev
```

## Environment variables

| Where | Name | Notes |
|---|---|---|
| backend | `MONGO_DB` | MongoDB connection string (required) |
| backend | `JWT_SECRET` | any long random string (required) |
| backend | `GITHUB_TOKEN` | strongly recommended. Without it GitHub allows 10 searches/min per IP, shared with every other app on Render's IP. A fine-grained token with no permissions is enough. |
| backend | `CLIENT_URL` | frontend origin(s) for CORS, comma-separated. Empty = allow all. |
| frontend | `VITE_API_URL` | backend URL, e.g. `https://repofindr.onrender.com` |

## API

| Method | Path | Auth | |
|---|---|---|---|
| POST | `/register` | | `{ username, email, password }` → `{ token, user }` |
| POST | `/login` | | `{ identifier, password }` (email or username) → `{ token, user }` |
| GET | `/user/me` | ✓ | |
| POST | `/user/:id/change-password` | ✓ | `{ currentPassword, newPassword }` |
| PUT | `/user/:id/edit-profile` | ✓ | `{ email }` (always applies to the signed-in user) |
| GET | `/search-repo` | | `topic, language, stars, forks, lastUpdated, sort, order, page` |
| GET | `/fetch-trending-repos` | | `since=daily\|weekly\|monthly, language, page` |
| GET | `/savedRepos` | ✓ | |
| POST | `/repo/save` | ✓ | |
| DELETE | `/savedRepos/:repoId` | ✓ | |
| DELETE | `/savedRepos` | ✓ | clear all |
| GET | `/health` | | db + GitHub token status |
