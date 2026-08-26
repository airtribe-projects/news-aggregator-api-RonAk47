// TTL cache backed by a Map. Insertion order is used as a simple FIFO
// eviction policy when maxEntries is reached.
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

    // Drop the oldest key (Map iteration order) if this insert would grow
    // the store past maxEntries.
    async set(key, value, ttlMs) {
        const ttl = Math.max(0, Number(ttlMs) || 0);
        const expiresAt = Date.now() + ttl;

        if (!this.store.has(key) && this.store.size >= this.maxEntries) {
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

    async del(key) {
        this.store.delete(key);
    }

    async clear() {
        this.store.clear();
    }
}

module.exports = AsyncInMemoryCache;
