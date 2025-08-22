import { cacheService } from './cache-service';

// Re-export the cache service for backward compatibility
export { cacheService };

// Export the CacheService class for direct usage
export { CacheService } from './cache-service';

// Legacy Redis client export (for server-side usage)
export const redis = cacheService;
