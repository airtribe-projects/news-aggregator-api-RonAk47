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

The same user routes are also mounted at `/register`, `/signup`, `/login`, and `/preferences`.

### News

All news routes require a Bearer token.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/news` | Articles matching the user's preferences |
| `GET` | `/news/search/:keyword` | Search articles by keyword |
| `POST` | `/news/:id/read` | Mark an article as read |
| `POST` | `/news/:id/favorite` | Mark an article as favorite |
| `GET` | `/news/read` | Read article ids |
| `GET` | `/news/favorites` | Favorite article ids |

Preferences that match NewsAPI categories (`business`, `technology`, …) or language codes (`en`, `de`, …) are applied as filters; other values are treated as keywords.
