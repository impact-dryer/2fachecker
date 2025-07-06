export interface TwoFAService {
  fetch2FAData(): Promise<Record<string, any>>;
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

interface CacheEntry {
  data: TwoFAResponse;
  timestamp: number;
}

export class TwoFAServiceImpl implements TwoFAService {
  private readonly API_URL: string = 'https://api.2fa.directory/v4/all.json';
  private readonly CACHE_DURATION_MS: number = 60 * 60 * 1000; // 1 hour in milliseconds
  private readonly DB_NAME: string = '2fa-checker-cache';
  private readonly DB_VERSION: number = 1;
  private readonly STORE_NAME: string = 'twofa-data';
  private readonly CACHE_KEY: string = 'api-response';

  private db: IDBDatabase | null = null;

  private async initDB(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          db.createObjectStore(this.STORE_NAME);
        }
      };
    });
  }

  private async getCachedData(): Promise<CacheEntry | null> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([this.STORE_NAME], 'readonly');
        const store = transaction.objectStore(this.STORE_NAME);
        const request = store.get(this.CACHE_KEY);

        request.onerror = () => {
          reject(new Error('Failed to read from cache'));
        };

        request.onsuccess = () => {
          resolve(request.result || null);
        };
      });
    } catch (error) {
      console.error('Error reading from cache:', error);
      return null;
    }
  }

  private async setCachedData(data: TwoFAResponse): Promise<void> {
    try {
      const db = await this.initDB();
      const cacheEntry: CacheEntry = {
        data,
        timestamp: Date.now()
      };

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([this.STORE_NAME], 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);
        const request = store.put(cacheEntry, this.CACHE_KEY);

        request.onerror = () => {
          reject(new Error('Failed to write to cache'));
        };

        request.onsuccess = () => {
          resolve();
        };
      });
    } catch (error) {
      console.error('Error writing to cache:', error);
      // Don't throw here, caching failure shouldn't break the main functionality
    }
  }

  async fetch2FAData(): Promise<TwoFAResponse> {
    // Check if we have valid cached data
    const cachedEntry = await this.getCachedData();
    const now = Date.now();
    
    if (cachedEntry && (now - cachedEntry.timestamp) < this.CACHE_DURATION_MS) {
      // Return cached data if it's less than 1 hour old
      return cachedEntry.data;
    }

    try {
      const response = await fetch(this.API_URL);
      if (!response.ok) {
        throw new Error(`2FA API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Cache the response in IndexedDB
      await this.setCachedData(data);
      
      return data;
    } catch (error) {
      // If we have cached data and the request fails, return cached data as fallback
      if (cachedEntry) {
        return cachedEntry.data;
      }
      
      // Optionally log or handle error here
      throw new Error('Failed to fetch 2FA data: ' + (error instanceof Error ? error.message : error));
    }
  }

  /**
   * Clear the cached data, forcing the next request to fetch fresh data
   */
  async clearCache(): Promise<void> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([this.STORE_NAME], 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);
        const request = store.delete(this.CACHE_KEY);

        request.onerror = () => {
          reject(new Error('Failed to clear cache'));
        };

        request.onsuccess = () => {
          resolve();
        };
      });
    } catch (error) {
      console.error('Error clearing cache:', error);
      throw error;
    }
  }

  /**
   * Check if the current cache is still valid (less than 1 hour old)
   */
  async isCacheValid(): Promise<boolean> {
    const cachedEntry = await this.getCachedData();
    if (!cachedEntry) {
      return false;
    }
    
    const now = Date.now();
    const cacheAge = now - cachedEntry.timestamp;
    return cacheAge < this.CACHE_DURATION_MS;
  }
}
