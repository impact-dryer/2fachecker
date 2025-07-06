import { TwoFAService, TwoFAServiceImpl } from '../services/twoFAService';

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

describe('TwoFAService', () => {
  let service: TwoFAService;

  beforeEach(() => {
    service = new TwoFAServiceImpl();
    jest.clearAllMocks();
    
    // Reset mocks
    mockIndexedDB.open.mockReturnValue(mockRequest);
    mockDB.transaction.mockReturnValue(mockTransaction);
    mockTransaction.objectStore.mockReturnValue(mockStore);
    mockStore.get.mockReturnValue(mockRequest);
    mockStore.put.mockReturnValue(mockRequest);
    mockStore.delete.mockReturnValue(mockRequest);
  });

  describe('Basic API functionality', () => {
    it('should return JSON data on success', async () => {
      const mockData = { 'example.com': { methods: ['sms'] } };
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      }) as any;

      // Mock successful DB operations
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      setTimeout(() => {
        mockRequest.result = null; // No cached data
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      setTimeout(() => {
        if (mockRequest.onsuccess) mockRequest.onsuccess(); // Put operation
      }, 20);

      await expect(service.fetch2FAData()).resolves.toEqual(mockData);
    });

    it('should throw on non-ok response', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      }) as any;

      // Mock DB operations
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      setTimeout(() => {
        mockRequest.result = null; // No cached data
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      await expect(service.fetch2FAData()).rejects.toThrow('2FA API error: 500 Internal Server Error');
    });

    it('should throw on fetch error', async () => {
      global.fetch = jest.fn().mockRejectedValue(new Error('network fail')) as any;

      // Mock DB operations
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      setTimeout(() => {
        mockRequest.result = null; // No cached data
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      await expect(service.fetch2FAData()).rejects.toThrow('Failed to fetch 2FA data: network fail');
    });
  });

  describe('Caching functionality', () => {
    it('should return cached data when available and valid', async () => {
      const mockData = { 'example.com': { methods: ['sms'] } };
      const cacheEntry = {
        data: mockData,
        timestamp: Date.now() - 30 * 60 * 1000, // 30 minutes ago (valid)
      };

      // Mock fetch to ensure it's not called
      global.fetch = jest.fn();

      // Mock DB init
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      // Mock getting cached data
      setTimeout(() => {
        mockRequest.result = cacheEntry;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      const result = await service.fetch2FAData();

      expect(result).toEqual(mockData);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should fetch fresh data when cache is expired', async () => {
      const cachedData = { 'old.com': { methods: ['email'] } };
      const freshData = { 'fresh.com': { methods: ['sms'] } };
      
      const expiredCacheEntry = {
        data: cachedData,
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago (expired)
      };

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(freshData),
      }) as any;

      // Mock DB init
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      // Mock getting expired cached data
      setTimeout(() => {
        mockRequest.result = expiredCacheEntry;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      // Mock put operation for new data
      setTimeout(() => {
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 20);

      const result = await service.fetch2FAData();

      expect(result).toEqual(freshData);
      expect(global.fetch).toHaveBeenCalled();
    });

    it('should return cached data as fallback when fetch fails', async () => {
      const cachedData = { 'cached.com': { methods: ['totp'] } };
      const expiredCacheEntry = {
        data: cachedData,
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago (expired)
      };

      global.fetch = jest.fn().mockRejectedValue(new Error('network error'));

      // Mock DB init
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      // Mock getting expired cached data
      setTimeout(() => {
        mockRequest.result = expiredCacheEntry;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      const result = await service.fetch2FAData();

      expect(result).toEqual(cachedData);
      expect(global.fetch).toHaveBeenCalled();
    });

    it('should check if cache is valid correctly', async () => {
      const validCacheEntry = {
        data: { 'test.com': { methods: ['sms'] } },
        timestamp: Date.now() - 30 * 60 * 1000, // 30 minutes ago
      };

      // Mock DB init
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      // Mock getting valid cached data
      setTimeout(() => {
        mockRequest.result = validCacheEntry;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      const isValid = await service.isCacheValid();
      expect(isValid).toBe(true);
    });

    it('should return false for expired cache', async () => {
      const expiredCacheEntry = {
        data: { 'test.com': { methods: ['sms'] } },
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
      };

      // Mock DB init
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      // Mock getting expired cached data
      setTimeout(() => {
        mockRequest.result = expiredCacheEntry;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      const isValid = await service.isCacheValid();
      expect(isValid).toBe(false);
    });

    it('should return false when no cache exists', async () => {
      // Mock DB init
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      // Mock getting no cached data
      setTimeout(() => {
        mockRequest.result = null;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      const isValid = await service.isCacheValid();
      expect(isValid).toBe(false);
    });

    it('should clear cache successfully', async () => {
      // Mock DB init
      setTimeout(() => {
        mockRequest.result = mockDB;
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 0);

      // Mock delete operation
      setTimeout(() => {
        if (mockRequest.onsuccess) mockRequest.onsuccess();
      }, 10);

      await expect(service.clearCache()).resolves.not.toThrow();
      expect(mockStore.delete).toHaveBeenCalledWith('api-response');
    });

    it('should handle cache errors gracefully', async () => {
      const mockData = { 'example.com': { methods: ['sms'] } };
      
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      }) as any;

      // Mock IndexedDB to not be available
      (global as any).indexedDB = undefined;

      // Should still work by falling back to fetch
      const result = await service.fetch2FAData();
      expect(result).toEqual(mockData);
      expect(global.fetch).toHaveBeenCalled();

      // Restore indexedDB mock
      (global as any).indexedDB = mockIndexedDB;
    });
  });
});
