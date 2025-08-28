class ClientCacheService {
  constructor() {
    this.cache = new Map();
    this.timestamps = new Map();
    this.defaultTTL = 15000; // 15 seconds default
  }

  set(key, data, ttl = this.defaultTTL) {
    this.cache.set(key, data);
    this.timestamps.set(key, Date.now() + ttl);
  }

  get(key) {
    const timestamp = this.timestamps.get(key);
    
    if (!timestamp || Date.now() > timestamp) {
      // Cache expired
      this.cache.delete(key);
      this.timestamps.delete(key);
      return null;
    }
    
    return this.cache.get(key);
  }

  has(key) {
    return this.get(key) !== null;
  }

  delete(key) {
    this.cache.delete(key);
    this.timestamps.delete(key);
  }

  clear() {
    this.cache.clear();
    this.timestamps.clear();
  }

  // Clean up expired entries
  cleanup() {
    const now = Date.now();
    for (const [key, timestamp] of this.timestamps.entries()) {
      if (now > timestamp) {
        this.cache.delete(key);
        this.timestamps.delete(key);
      }
    }
  }

  // Generate cache key from URL and params
  generateKey(url, params = {}) {
    const paramString = Object.keys(params).length > 0 
      ? '?' + new URLSearchParams(params).toString()
      : '';
    return `${url}${paramString}`;
  }

  // Get cache statistics
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }

  // Batch operations
  setMultiple(entries, ttl = this.defaultTTL) {
    entries.forEach(({ key, data }) => {
      this.set(key, data, ttl);
    });
  }

  getMultiple(keys) {
    const results = {};
    keys.forEach(key => {
      const data = this.get(key);
      if (data !== null) {
        results[key] = data;
      }
    });
    return results;
  }
}

// Create singleton instance
const clientCache = new ClientCacheService();

// Clean up expired entries every minute
setInterval(() => {
  clientCache.cleanup();
}, 60000);

export default clientCache;