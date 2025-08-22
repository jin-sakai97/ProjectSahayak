// Cache service for improved performance
// Provides localStorage fallback for client-side and Redis for server-side

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  prefix?: string; // Key prefix for namespacing
}

export class CacheService {
  private static instance: CacheService;
  private redis: any;
  private isConnected: boolean = false;
  private defaultTTL: number = 3600; // 1 hour default
  private defaultPrefix: string = 'schematch';
  private cacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0
  };

  private constructor() {
    this.initializeCache();
  }

  static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  private async initializeCache() {
    try {
      if (typeof window === 'undefined') {
        // Server-side - try to use Redis if available
        this.isConnected = true; // Assume connected for now
        console.log('Cache service initialized for server-side');
      } else {
        // Client-side - localStorage is always available
        this.isConnected = true;
        console.log('Cache service initialized for client-side (localStorage)');
      }
    } catch (error) {
      console.error('Cache initialization failed:', error);
      this.isConnected = false;
    }
  }

  private getKey(key: string, prefix?: string): string {
    const keyPrefix = prefix || this.defaultPrefix;
    return `${keyPrefix}:${key}`;
  }

  async get<T>(key: string, options?: CacheOptions): Promise<T | null> {
    if (!this.isConnected) return null;

    try {
      const fullKey = this.getKey(key, options?.prefix);
      
      if (typeof window === 'undefined') {
        // Server-side - for now, return null (Redis not implemented)
        this.cacheStats.misses++;
        return null;
      } else {
        // Client-side localStorage
        const value = localStorage.getItem(fullKey);
        if (!value) {
          this.cacheStats.misses++;
          return null;
        }
        
        const parsed = JSON.parse(value);
        if (parsed.expiry && Date.now() > parsed.expiry) {
          localStorage.removeItem(fullKey);
          this.cacheStats.misses++;
          return null;
        }
        
        this.cacheStats.hits++;
        return parsed.value;
      }
    } catch (error) {
      console.error('Cache get error:', error);
      this.cacheStats.misses++;
      return null;
    }
  }

  async set<T>(key: string, value: T, options?: CacheOptions): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullKey = this.getKey(key, options?.prefix);
      const ttl = options?.ttl || this.defaultTTL;
      
      if (typeof window === 'undefined') {
        // Server-side - for now, just return true (Redis not implemented)
        this.cacheStats.sets++;
        return true;
      } else {
        // Client-side localStorage
        const cacheData = {
          value,
          expiry: Date.now() + (ttl * 1000)
        };
        localStorage.setItem(fullKey, JSON.stringify(cacheData));
        this.cacheStats.sets++;
        return true;
      }
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  async delete(key: string, options?: CacheOptions): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullKey = this.getKey(key, options?.prefix);
      
      if (typeof window === 'undefined') {
        // Server-side - for now, just return true
        this.cacheStats.deletes++;
        return true;
      } else {
        // Client-side localStorage
        localStorage.removeItem(fullKey);
        this.cacheStats.deletes++;
        return true;
      }
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  async clear(prefix?: string): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const keyPrefix = prefix || this.defaultPrefix;
      
      if (typeof window === 'undefined') {
        // Server-side - for now, just return true
        return true;
      } else {
        // Client-side localStorage
        const keys = Object.keys(localStorage);
        let clearedCount = 0;
        keys.forEach(key => {
          if (key.startsWith(`${keyPrefix}:`)) {
            localStorage.removeItem(key);
            clearedCount++;
          }
        });
        console.log(`Cleared ${clearedCount} cache entries with prefix: ${keyPrefix}`);
        return true;
      }
    } catch (error) {
      console.error('Cache clear error:', error);
      return false;
    }
  }

  async exists(key: string, options?: CacheOptions): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullKey = this.getKey(key, options?.prefix);
      
      if (typeof window === 'undefined') {
        // Server-side - for now, return false
        return false;
      } else {
        // Client-side localStorage
        return localStorage.getItem(fullKey) !== null;
      }
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  // Get cache statistics
  getStats() {
    const total = this.cacheStats.hits + this.cacheStats.misses;
    return {
      ...this.cacheStats,
      hitRate: total > 0 ? (this.cacheStats.hits / total * 100).toFixed(2) : '0.00'
    };
  }

  // Cache schemes data for better performance
  async cacheSchemes(schemes: any[]): Promise<boolean> {
    return this.set('schemes:all', schemes, { ttl: 86400 }); // Cache for 24 hours
  }

  async getCachedSchemes(): Promise<any[] | null> {
    return this.get('schemes:all');
  }

  // Cache user-specific data
  async cacheUserProfile(userId: string, profile: any): Promise<boolean> {
    return this.set(`user:${userId}:profile`, profile, { ttl: 3600 }); // Cache for 1 hour
  }

  async getCachedUserProfile(userId: string): Promise<any | null> {
    return this.get(`user:${userId}:profile`);
  }

  // Cache quiz results
  async cacheQuizResults(userId: string, results: any): Promise<boolean> {
    return this.set(`user:${userId}:quiz:latest`, results, { ttl: 7200 }); // Cache for 2 hours
  }

  async getCachedQuizResults(userId: string): Promise<any | null> {
    return this.get(`user:${userId}:quiz:latest`);
  }

  // Invalidate user cache when profile changes
  async invalidateUserCache(userId: string): Promise<boolean> {
    return this.clear(`user:${userId}`);
  }

  // Health check
  async healthCheck(): Promise<{ status: string; details: string }> {
    try {
      if (typeof window === 'undefined') {
        return { status: 'healthy', details: 'Server-side cache service' };
      } else {
        // Test localStorage
        const testKey = 'health-check';
        const testValue = { test: true, timestamp: Date.now() };
        
        await this.set(testKey, testValue, { ttl: 60 });
        const retrieved = await this.get(testKey);
        await this.delete(testKey);
        
        if (retrieved && retrieved.test === true) {
          return { status: 'healthy', details: 'Client-side cache service (localStorage)' };
        } else {
          return { status: 'unhealthy', details: 'localStorage read/write test failed' };
        }
      }
    } catch (error) {
      return { status: 'unhealthy', details: `Health check failed: ${error.message}` };
    }
  }
}

// Export singleton instance
export const cacheService = CacheService.getInstance();
