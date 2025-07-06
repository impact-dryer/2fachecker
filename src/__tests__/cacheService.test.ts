import { CacheService, CacheEntry, IndexedDbCacheService } from '../services/cacheService';

// Mock IndexedDB
const mockIndexedDB = {
  open: jest.fn(),
  databases: jest.fn(),
};

const mockDB = {
  transaction: jest.fn(),
  createObjectStore: jest.fn(),
  objectStoreNames: {
    contains: jest.fn().mockReturnValue(false),
  },
};

const mockTransaction = {
  objectStore: jest.fn(),
};

const mockStore = {
  get: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
};

const mockRequest = {
  onsuccess: null as any,
  onerror: null as any,
  onupgradeneeded: null as any,
  result: null as any,
};

// Set up IndexedDB mock
(global as any).indexedDB = mockIndexedDB;

describe('IndexedDbCacheService', () => {
  let cacheService: CacheService<any>;

  beforeEach(() => {
    cacheService = new IndexedDbCacheService('test-db', 'test-store', 1);
    jest.clearAllMocks();
    
    // Reset mocks
    mockIndexedDB.open.mockReturnValue(mockRequest);
    mockDB.transaction.mockReturnValue(mockTransaction);
    mockTransaction.objectStore.mockReturnValue(mockStore);
    mockStore.get.mockReturnValue(mockRequest);
    mockStore.put.mockReturnValue(mockRequest);
    mockStore.delete.mockReturnValue(mockRequest);
  });

  describe('get', () => {
    it('should return cached data when available', async () => {
      const testData = { key: 'value' };
      const cacheEntry: CacheEntry<any> = {
        data: testData,
        timestamp: Date.now(),
      };

      // Mock DB operations
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      setTimeout(() => {
        mockRequest.result = cacheEntry;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      const result = await cacheService.get('test-key');
      expect(result).toEqual(cacheEntry);
    });

    it('should return null when no data is cached', async () => {
      // Mock DB operations
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      setTimeout(() => {
        mockRequest.result = null;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      const result = await cacheService.get('test-key');
      expect(result).toBeNull();
    });

    it('should handle errors gracefully', async () => {
      // Mock IndexedDB to not be available
      (global as any).indexedDB = undefined;

      const result = await cacheService.get('test-key');
      expect(result).toBeNull();

      // Restore indexedDB mock
      (global as any).indexedDB = mockIndexedDB;
    });
  });

  describe('set', () => {
    it('should store data with timestamp', async () => {
      const testData = { key: 'value' };

      // Mock DB operations
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      setTimeout(() => {
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      await expect(cacheService.set('test-key', testData)).resolves.not.toThrow();
      expect(mockStore.put).toHaveBeenCalledWith(
        expect.objectContaining({
          data: testData,
          timestamp: expect.any(Number),
        }),
        'test-key'
      );
    });
  });

  describe('delete', () => {
    it('should delete cached data', async () => {
      // Mock DB operations
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      setTimeout(() => {
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      await expect(cacheService.delete('test-key')).resolves.not.toThrow();
      expect(mockStore.delete).toHaveBeenCalledWith('test-key');
    });
  });

  describe('isValid', () => {
    it('should return true for valid cache entry', () => {
      const cacheEntry: CacheEntry<any> = {
        data: { key: 'value' },
        timestamp: Date.now() - 30 * 60 * 1000, // 30 minutes ago
      };

      const isValid = cacheService.isValid(cacheEntry, 60 * 60 * 1000); // 1 hour max age
      expect(isValid).toBe(true);
    });

    it('should return false for expired cache entry', () => {
      const cacheEntry: CacheEntry<any> = {
        data: { key: 'value' },
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
      };

      const isValid = cacheService.isValid(cacheEntry, 60 * 60 * 1000); // 1 hour max age
      expect(isValid).toBe(false);
    });

    it('should return false for null cache entry', () => {
      const isValid = cacheService.isValid(null, 60 * 60 * 1000);
      expect(isValid).toBe(false);
    });
  });
});
