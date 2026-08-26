const axios = require('axios');
const User = require('../models/users.model');
const config = require('../config');
const AppError = require('../utils/app-error.util');
const AsyncInMemoryCache = require('../utils/async-cache.util');

const newsCache = new AsyncInMemoryCache({
    maxEntries: config.newsCacheMaxEntries
});
const newsCacheTtlMs = config.newsCacheTtlSeconds * 1000;

const CATEGORY_SET = new Set([
    'business',
    'entertainment',
    'general',
    'health',
    'science',
    'sports',
    'technology'
]);

const LANGUAGE_SET = new Set([
    'ar',
    'de',
    'en',
    'es',
    'fr',
    'he',
    'it',
    'nl',
    'no',
    'pt',
    'ru',
    'sv',
    'ud',
    'zh'
]);

function normalizePreference(input) {
    return String(input || '')
        .trim()
        .toLowerCase();
}

// Preferences are a mixed string list. NewsAPI categories and language codes
// become filters; everything else is joined as an OR keyword query.
function buildQueryFromPreferences(preferences) {
    const values = [
        ...new Set((preferences || []).map(normalizePreference).filter(Boolean))
    ];
    const language = values.find((item) => LANGUAGE_SET.has(item));
    const categories = values.filter((item) => CATEGORY_SET.has(item));
    const keywords = values.filter(
        (item) => !LANGUAGE_SET.has(item) && !CATEGORY_SET.has(item)
    );

    const queryTokens = [...categories, ...keywords];

    return {
        language,
        query: queryTokens.length ? queryTokens.join(' OR ') : 'latest news'
    };
}

function normalizeArticle(article) {
    return {
        title: article.title || '',
        description: article.description || '',
        url: article.url || '',
        imageUrl: article.urlToImage || '',
        publishedAt: article.publishedAt || null,
        source: article.source && article.source.name ? article.source.name : ''
    };
}

function buildNewsCacheKey({ language, query }) {
    return `language:${language || 'all'}|query:${query}`;
}

function normalizeSearchKeyword(keyword) {
    return String(keyword || '')
        .trim()
        .replace(/\s+/g, ' ');
}

// Inverse of buildNewsCacheKey so the background refresher can replay
// the original NewsAPI request for each cached entry.
function parseNewsCacheKey(key) {
    const normalizedKey = String(key || '');
    const prefix = 'language:';
    const marker = '|query:';
    const markerIndex = normalizedKey.indexOf(marker);

    if (!normalizedKey.startsWith(prefix) || markerIndex === -1) {
        return null;
    }

    const languagePart = normalizedKey.slice(prefix.length, markerIndex);
    const query = normalizedKey.slice(markerIndex + marker.length);

    if (!query) {
        return null;
    }

    return {
        language: languagePart === 'all' ? undefined : languagePart,
        query
    };
}

// Serves NewsAPI `/everything` results from the in-memory cache unless
// bypassCache is set (used by the periodic refresh`ˀer).
async function fetchArticlesFromNewsApi({
    query,
    language,
    bypassCache = false
}) {
    if (!config.newsApiKey) {
        throw new AppError('News API key is not configured', 500);
    }

    const cacheKey = buildNewsCacheKey({ language, query });
    if (!bypassCache) {
        const cachedNews = await newsCache.get(cacheKey);
        if (cachedNews) {
            return cachedNews;
        }
    }

    const params = {
        apiKey: config.newsApiKey,
        q: query,
        sortBy: 'publishedAt',
        pageSize: 20
    };

    if (language) {
        params.language = language;
    }

    try {
        const response = await axios.get(
            `${config.newsApiBaseUrl}/everything`,
            {
                params,
                timeout: 10000
            }
        );

        const payload = response.data || {};
        if (payload.status !== 'ok') {
            throw new AppError('News API returned an invalid response', 502);
        }

        const normalizedArticles = (payload.articles || []).map(
            normalizeArticle
        );
        await newsCache.set(cacheKey, normalizedArticles, newsCacheTtlMs);

        return normalizedArticles;
    } catch (err) {
        if (err instanceof AppError) {
            throw err;
        }

        if (err.response) {
            const message =
                err.response.data && err.response.data.message
                    ? err.response.data.message
                    : 'News provider request failed';
            throw new AppError(`News API failure: ${message}`, 502);
        }

        if (err.code === 'ECONNABORTED') {
            throw new AppError('News API request timed out', 504);
        }

        throw new AppError('Failed to fetch news articles', 502);
    }
}

async function getUserByIdOrFail(userId) {
    const user = await User.findById(userId).lean();
    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user;
}

async function getNewsForUser(userId) {
    const user = await getUserByIdOrFail(userId);
    const { language, query } = buildQueryFromPreferences(
        user.preferences || []
    );

    return fetchArticlesFromNewsApi({ query, language });
}

async function searchNewsByKeyword(userId, keyword) {
    const normalizedKeyword = normalizeSearchKeyword(keyword);
    const user = await getUserByIdOrFail(userId);
    const { language } = buildQueryFromPreferences(user.preferences || []);

    return fetchArticlesFromNewsApi({
        query: normalizedKeyword,
        language
    });
}

async function markArticleAsRead(userId, articleId) {
    const normalizedArticleId = articleId.trim();
    const user = await User.findByIdAndUpdate(
        userId,
        { $addToSet: { readArticleIds: normalizedArticleId } },
        { new: true }
    ).lean();

    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user.readArticleIds || [];
}

async function markArticleAsFavorite(userId, articleId) {
    const normalizedArticleId = articleId.trim();
    const user = await User.findByIdAndUpdate(
        userId,
        { $addToSet: { favoriteArticleIds: normalizedArticleId } },
        { new: true }
    ).lean();

    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user.favoriteArticleIds || [];
}

async function getReadArticles(userId) {
    const user = await getUserByIdOrFail(userId);
    return user.readArticleIds || [];
}

async function getFavoriteArticles(userId) {
    const user = await getUserByIdOrFail(userId);
    return user.favoriteArticleIds || [];
}

let refreshTimer = null;
let refreshInFlight = false;

// Re-fetches every live cache key so popular queries stay warm without
// waiting for TTL expiry. Skips if a previous refresh is still running.
async function refreshCachedNews() {
    if (refreshInFlight || !config.newsApiKey) {
        return;
    }

    refreshInFlight = true;

    try {
        const cacheKeys = await newsCache.keys();
        if (!cacheKeys.length) {
            return;
        }

        for (const cacheKey of cacheKeys) {
            const parsed = parseNewsCacheKey(cacheKey);
            if (!parsed) {
                continue;
            }

            try {
                await fetchArticlesFromNewsApi({
                    query: parsed.query,
                    language: parsed.language,
                    bypassCache: true
                });
            } catch (err) {
                console.error(
                    `News cache refresh failed for "${cacheKey}":`,
                    err.message
                );
            }
        }
    } finally {
        refreshInFlight = false;
    }
}

// Starts a single interval loop (idempotent) that refreshes cached news.
function startNewsCacheRefresher() {
    const intervalMs = config.newsCacheRefreshIntervalSeconds * 1000;

    if (refreshTimer || intervalMs <= 0) {
        return;
    }

    refreshTimer = setInterval(() => {
        refreshCachedNews().catch((err) => {
            console.error('News cache refresh failed:', err.message);
        });
    }, intervalMs);

    console.log(
        `News cache refresher started (every ${config.newsCacheRefreshIntervalSeconds}s)`
    );
}

function stopNewsCacheRefresher() {
    if (!refreshTimer) {
        return;
    }

    clearInterval(refreshTimer);
    refreshTimer = null;
}

module.exports = {
    getNewsForUser,
    searchNewsByKeyword,
    markArticleAsRead,
    markArticleAsFavorite,
    getReadArticles,
    getFavoriteArticles,
    startNewsCacheRefresher,
    stopNewsCacheRefresher,
    refreshCachedNews,
    __newsCache: newsCache
};
