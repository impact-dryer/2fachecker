import { CacheService, IndexedDbCacheService } from './cacheService';

export interface TwoFAService {
  fetch2FAData(): Promise<TwoFAResponse>;
  clearCache(): Promise<void>;
  isCacheValid(): Promise<boolean>;
}

export type TwoFAResponse = {
  [domain: string]: {
    methods?: string[];
    documentation?: string;
    recovery?: string;
    notes?: string;
    [customMethod: string]: any; // for custom-software, custom-hardware, etc.
  };
};

export class TwoFAServiceImpl implements TwoFAService {
  private readonly API_URL: string = 'https://api.2fa.directory/v4/all.json';
  private readonly CACHE_DURATION_MS: number = 60 * 60 * 1000; // 1 hour in milliseconds
  private readonly CACHE_KEY: string = 'api-response';
  
  private cacheService: CacheService<TwoFAResponse>;

  constructor(cacheService: CacheService<TwoFAResponse>) {
    // Default to IndexedDbCacheService if none provided
    this.cacheService = cacheService;;
  }

  async fetch2FAData(): Promise<TwoFAResponse> {
    try {
      // Check if we have valid cached data
      const cachedEntry = await this.cacheService.get(this.CACHE_KEY);
      
      if (this.cacheService.isValid(cachedEntry, this.CACHE_DURATION_MS)) {
        // Return cached data if it's less than 1 hour old
        return cachedEntry!.data;
      }
      
      // Try to fetch fresh data
      const data = await this.fetchData();
      
      // Cache the response
      await this.cacheService.set(this.CACHE_KEY, data);
      
      return data;
    } catch (error) {
      // If caching failed but we still have cached data, try to use it
      if ((error instanceof Error && error.message?.includes('Cache error')) || 
          (error instanceof Error && error.message?.includes('Failed to read from cache'))) {
        // Cache service error - fall back to fetch
        try {
            const data = await this.fetchData();
        
          // Try to cache the response (might fail again, but we'll ignore it)
          try {
            await this.cacheService.set(this.CACHE_KEY, data);
          } catch {
            // Ignore cache set errors
          }
          
          return data;
        } catch (fetchError) {
          throw new Error('Failed to fetch 2FA data: ' + (fetchError instanceof Error ? fetchError.message : fetchError));
        }
      }
      
      // For other errors (like fetch errors), try to get cached data as fallback
      try {
        const cachedEntry = await this.cacheService.get(this.CACHE_KEY);
        if (cachedEntry) {
          return cachedEntry.data;
        }
      } catch {
        // Ignore cache errors when using as fallback
      }
      
      // No cached data available, re-throw the original error
      throw new Error('Failed to fetch 2FA data: ' + (error instanceof Error ? error.message : error));
    }
  }

  private async fetchData() {
    const response = await fetch(this.API_URL);
    if (!response.ok) {
      throw new Error(`2FA API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  }

  /**
   * Clear the cached data, forcing the next request to fetch fresh data
   */
  async clearCache(): Promise<void> {
    await this.cacheService.delete(this.CACHE_KEY);
  }

  /**
   * Check if the current cache is still valid (less than 1 hour old)
   */
  async isCacheValid(): Promise<boolean> {
    try {
      const cachedEntry = await this.cacheService.get(this.CACHE_KEY);
      return this.cacheService.isValid(cachedEntry, this.CACHE_DURATION_MS);
    } catch {
      // If cache service fails, consider cache invalid
      return false;
    }
  }
}
