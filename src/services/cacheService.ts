export interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

export interface CacheService<T> {
  /**
   * Get cached data if available
   */
  get(key: string): Promise<CacheEntry<T> | null>;
  
  /**
   * Set data in cache with current timestamp
   */
  set(key: string, data: T): Promise<void>;
  
  /**
   * Clear specific cached data by key
   */
  delete(key: string): Promise<void>;
  
  /**
   * Check if cached data is still valid based on duration
   */
  isValid(cacheEntry: CacheEntry<T> | null, maxAgeMs: number): boolean;
}

export class IndexedDbCacheService<T> implements CacheService<T> {
  private readonly dbName: string;
  private readonly dbVersion: number;
  private readonly storeName: string;
  private db: IDBDatabase | null = null;

  constructor(dbName: string, storeName: string, dbVersion: number = 1) {
    this.dbName = dbName;
    this.storeName = storeName;
    this.dbVersion = dbVersion;
  }

  private async initDB(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
    });
  }

  async get(key: string): Promise<CacheEntry<T> | null> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([this.storeName], 'readonly');
        const store = transaction.objectStore(this.storeName);
        const request = store.get(key);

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

  async set(key: string, data: T): Promise<void> {
    try {
      const db = await this.initDB();
      const cacheEntry: CacheEntry<T> = {
        data,
        timestamp: Date.now()
      };

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([this.storeName], 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.put(cacheEntry, key);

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

  async delete(key: string): Promise<void> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([this.storeName], 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.delete(key);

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

  isValid(cacheEntry: CacheEntry<T> | null, maxAgeMs: number): boolean {
    if (!cacheEntry) {
      return false;
    }
    
    const now = Date.now();
    const cacheAge = now - cacheEntry.timestamp;
    return cacheAge < maxAgeMs;
  }
}
