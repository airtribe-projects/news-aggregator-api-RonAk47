require('dotenv').config();

function requireEnv(name) {
    const value = process.env[name];
    if (!value || !String(value).trim()) {
        console.error(`Missing required environment variable: ${name}`);
        process.exit(1);
    }
    return value.trim();
}

module.exports = {
    port: process.env.PORT || 4000,
    apiBasePath: process.env.API_BASE_PATH || '/news-aggregator/v1',
    jwtSecret: requireEnv('JWT_SECRET'),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
    mongoUri: requireEnv('MONGO_URI'),
    newsApiKey: process.env.NEWS_API_KEY || '',
    newsApiBaseUrl: requireEnv('NEWS_API_BASE_URL'),
    newsCacheTtlSeconds: Number(process.env.NEWS_CACHE_TTL_SECONDS || 300),
    newsCacheMaxEntries: Number(process.env.NEWS_CACHE_MAX_ENTRIES || 200),
    newsCacheRefreshIntervalSeconds: Number(
        process.env.NEWS_CACHE_REFRESH_INTERVAL_SECONDS || 240
    ),
    bcryptSaltRounds: 10
};
