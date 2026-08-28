// TTL cache backed by a Map. Expired entries are purged before evicting the
// oldest surviving entry for capacity.
class AsyncInMemoryCache {
    constructor({ maxEntries = 200 } = {}) {
        this.maxEntries = maxEntries;
        this.store = new Map();
    }

    async get(key) {
        const entry = this.store.get(key);
        if (!entry) {
            return null;
        }

        if (entry.expiresAt <= Date.now()) {
            this.store.delete(key);
            return null;
        }

        return entry.value;
    }

    // Re-setting an existing key deletes it first so it moves to the newest
    // position, otherwise a just-refreshed key could get evicted ahead of an
    // older, soon-to-expire one.
    async set(key, value, ttlMs) {
        const ttl = Number(ttlMs);
        if (!Number.isFinite(ttl) || ttl <= 0) {
            throw new Error(
                `AsyncInMemoryCache.set: ttlMs must be a positive number, got ${ttlMs}`
            );
        }

        const expiresAt = Date.now() + ttl;

        this.store.delete(key);
        this._purgeExpired();

        if (this.store.size >= this.maxEntries) {
            const oldestKey = this.store.keys().next().value;
            if (oldestKey !== undefined) {
                this.store.delete(oldestKey);
            }
        }

        this.store.set(key, {
            value,
            expiresAt
        });
    }

    _purgeExpired() {
        const now = Date.now();
        for (const [key, entry] of this.store.entries()) {
            if (entry.expiresAt <= now) {
                this.store.delete(key);
            }
        }
    }

    async keys() {
        const now = Date.now();
        const keys = [];

        for (const [key, entry] of this.store.entries()) {
            if (entry.expiresAt <= now) {
                this.store.delete(key);
                continue;
            }
            keys.push(key);
        }

        return keys;
    }
}

module.exports = AsyncInMemoryCache;
