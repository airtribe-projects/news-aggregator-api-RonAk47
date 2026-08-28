require('dotenv').config();

// Throws instead of exiting, so app.js (not this module) decides how to
// handle a startup failure.
function requireEnv(name) {
    const value = process.env[name];
    if (!value || !String(value).trim()) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value.trim();
}

// Parses an env var as a positive integer, falling back to `fallback` when
// unset/blank, and throws if it's set but not a positive integer.
function parsePositiveInt(name, fallback) {
    const raw = process.env[name];
    if (raw === undefined || String(raw).trim() === '') {
        return fallback;
    }

    const value = Number(raw);
    if (!Number.isInteger(value) || value <= 0) {
        throw new Error(
            `Invalid value for ${name}: "${raw}". Must be a positive integer.`
        );
    }

    return value;
}

module.exports = {
    port: process.env.PORT || 4000,
    jwtSecret: requireEnv('JWT_SECRET'),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
    mongoUri: requireEnv('MONGO_URI'),
    newsApiKey: requireEnv('NEWS_API_KEY'),
    newsApiBaseUrl: requireEnv('NEWS_API_BASE_URL'),
    newsCacheTtlSeconds: parsePositiveInt('NEWS_CACHE_TTL_SECONDS', 300),
    newsCacheMaxEntries: parsePositiveInt('NEWS_CACHE_MAX_ENTRIES', 200),
    newsCacheRefreshIntervalSeconds: parsePositiveInt(
        'NEWS_CACHE_REFRESH_INTERVAL_SECONDS',
        240
    ),
    bcryptSaltRounds: 10
};
