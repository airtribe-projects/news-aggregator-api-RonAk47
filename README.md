[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=24312881&assignment_repo_type=AssignmentRepo)

# News Aggregator API

Express API for user auth, news preferences, and personalized articles from [NewsAPI](https://newsapi.org/). Preferences, read, and favorite state are stored in MongoDB. News responses are cached in memory.

Requires **Node.js 18+**, MongoDB, and a NewsAPI key.

## Setup

```bash
npm install
cp .env.example .env
```

Set `JWT_SECRET`, `MONGO_URI`, and `NEWS_API_KEY` in `.env`. Then:

```bash
npm run start    # production
npm run dev      # nodemon
npm run test
```

Default port: `4000`. Protected routes need `Authorization: Bearer <token>`.

## Endpoints

### Users

| Method | Path | Auth | Body / notes |
| --- | --- | --- | --- |
| `POST` | `/users/register` or `/users/signup` | No | `{ "name", "email", "password", "preferences"? }` — password min 8 chars; preferences is a string array |
| `POST` | `/users/login` | No | `{ "email", "password" }` → `{ "token" }` |
| `GET` | `/users/preferences` | Yes | `{ "preferences": string[] }` |
| `PUT` | `/users/preferences` | Yes | `{ "preferences": string[] }` |

### News

All news routes require a Bearer token.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/news` | Articles matching the user's preferences, each with an `id` |
| `GET` | `/news/search/:keyword` | Search articles by keyword, each with an `id` |
| `POST` | `/news/:id/read` | Mark an article as read (`id` from a prior `/news` or `/news/search` response) |
| `POST` | `/news/:id/favorite` | Mark an article as favorite (`id` from a prior `/news` or `/news/search` response) |
| `GET` | `/news/read` | All read articles (full article objects) |
| `GET` | `/news/favorites` | All favorite articles (full article objects) |

Preferences that match NewsAPI categories (`business`, `technology`, …) or language codes (`en`, `de`, …) are applied as filters; other values are treated as keywords.

An article's `id` is a hash of its `url`, generated when it's returned by `/news` or `/news/search/:keyword`. `POST /news/:id/read` and `/news/:id/favorite` return `404` if `id` doesn't match an article seen recently enough to still be in the server's in-memory article registry — fetch or search for the article again first.
