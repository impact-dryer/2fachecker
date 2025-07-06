import { TwoFAService, TwoFAServiceImpl, TwoFAResponse } from '../services/twoFAService';
import { CacheService, CacheEntry } from '../services/cacheService';

// Mock CacheService
const mockCacheService: jest.Mocked<CacheService<TwoFAResponse>> = {
  get: jest.fn(),
  set: jest.fn(),
  delete: jest.fn(),
  isValid: jest.fn(),
};

describe('TwoFAService', () => {
  let service: TwoFAService;

  beforeEach(() => {
    service = new TwoFAServiceImpl(mockCacheService);
    jest.clearAllMocks();
  });

  describe('Basic API functionality', () => {
    it('should return JSON data on success', async () => {
      const mockData = { 'example.com': { methods: ['sms'] } };
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      }) as any;

      // Mock cache miss
      mockCacheService.get.mockResolvedValue(null);
      mockCacheService.isValid.mockReturnValue(false);
      mockCacheService.set.mockResolvedValue();

      const result = await service.fetch2FAData();

      expect(result).toEqual(mockData);
      expect(mockCacheService.get).toHaveBeenCalledWith('api-response');
      expect(mockCacheService.set).toHaveBeenCalledWith('api-response', mockData);
    });

    it('should throw on non-ok response', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      }) as any;

      // Mock cache miss
      mockCacheService.get.mockResolvedValue(null);
      mockCacheService.isValid.mockReturnValue(false);

      await expect(service.fetch2FAData()).rejects.toThrow('2FA API error: 500 Internal Server Error');
    });

    it('should throw on fetch error', async () => {
      global.fetch = jest.fn().mockRejectedValue(new Error('network fail')) as any;

      // Mock cache miss
      mockCacheService.get.mockResolvedValue(null);
      mockCacheService.isValid.mockReturnValue(false);

      await expect(service.fetch2FAData()).rejects.toThrow('Failed to fetch 2FA data: network fail');
    });
  });

  describe('Caching functionality', () => {
    it('should return cached data when available and valid', async () => {
      const mockData = { 'example.com': { methods: ['sms'] } };
      const cacheEntry: CacheEntry<TwoFAResponse> = {
        data: mockData,
        timestamp: Date.now() - 30 * 60 * 1000, // 30 minutes ago (valid)
      };

      // Mock fetch to ensure it's not called
      global.fetch = jest.fn();

      // Mock cache hit
      mockCacheService.get.mockResolvedValue(cacheEntry);
      mockCacheService.isValid.mockReturnValue(true);

      const result = await service.fetch2FAData();

      expect(result).toEqual(mockData);
      expect(global.fetch).not.toHaveBeenCalled();
      expect(mockCacheService.get).toHaveBeenCalledWith('api-response');
      expect(mockCacheService.isValid).toHaveBeenCalledWith(cacheEntry, 60 * 60 * 1000);
    });

    it('should fetch fresh data when cache is expired', async () => {
      const cachedData = { 'old.com': { methods: ['email'] } };
      const freshData = { 'fresh.com': { methods: ['sms'] } };
      
      const expiredCacheEntry: CacheEntry<TwoFAResponse> = {
        data: cachedData,
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago (expired)
      };

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(freshData),
      }) as any;

      // Mock expired cache
      mockCacheService.get.mockResolvedValue(expiredCacheEntry);
      mockCacheService.isValid.mockReturnValue(false);
      mockCacheService.set.mockResolvedValue();

      const result = await service.fetch2FAData();

      expect(result).toEqual(freshData);
      expect(global.fetch).toHaveBeenCalled();
      expect(mockCacheService.set).toHaveBeenCalledWith('api-response', freshData);
    });

    it('should return cached data as fallback when fetch fails', async () => {
      const cachedData = { 'cached.com': { methods: ['totp'] } };
      const expiredCacheEntry: CacheEntry<TwoFAResponse> = {
        data: cachedData,
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago (expired)
      };

      global.fetch = jest.fn().mockRejectedValue(new Error('network error'));

      // Mock expired cache that should be used as fallback
      mockCacheService.get.mockResolvedValue(expiredCacheEntry);
      mockCacheService.isValid.mockReturnValue(false);

      const result = await service.fetch2FAData();

      expect(result).toEqual(cachedData);
      expect(global.fetch).toHaveBeenCalled();
    });

    it('should check if cache is valid correctly', async () => {
      const validCacheEntry: CacheEntry<TwoFAResponse> = {
        data: { 'test.com': { methods: ['sms'] } },
        timestamp: Date.now() - 30 * 60 * 1000, // 30 minutes ago
      };

      mockCacheService.get.mockResolvedValue(validCacheEntry);
      mockCacheService.isValid.mockReturnValue(true);

      const isValid = await service.isCacheValid();
      
      expect(isValid).toBe(true);
      expect(mockCacheService.get).toHaveBeenCalledWith('api-response');
      expect(mockCacheService.isValid).toHaveBeenCalledWith(validCacheEntry, 60 * 60 * 1000);
    });

    it('should return false for expired cache', async () => {
      const expiredCacheEntry: CacheEntry<TwoFAResponse> = {
        data: { 'test.com': { methods: ['sms'] } },
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
      };

      mockCacheService.get.mockResolvedValue(expiredCacheEntry);
      mockCacheService.isValid.mockReturnValue(false);

      const isValid = await service.isCacheValid();
      
      expect(isValid).toBe(false);
      expect(mockCacheService.isValid).toHaveBeenCalledWith(expiredCacheEntry, 60 * 60 * 1000);
    });

    it('should return false when no cache exists', async () => {
      mockCacheService.get.mockResolvedValue(null);
      mockCacheService.isValid.mockReturnValue(false);

      const isValid = await service.isCacheValid();
      
      expect(isValid).toBe(false);
      expect(mockCacheService.get).toHaveBeenCalledWith('api-response');
      expect(mockCacheService.isValid).toHaveBeenCalledWith(null, 60 * 60 * 1000);
    });

    it('should clear cache successfully', async () => {
      mockCacheService.delete.mockResolvedValue();

      await expect(service.clearCache()).resolves.not.toThrow();
      expect(mockCacheService.delete).toHaveBeenCalledWith('api-response');
    });

    it('should handle cache errors gracefully', async () => {
      const mockData = { 'example.com': { methods: ['sms'] } };
      
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      }) as any;

      // Mock cache error
      mockCacheService.get.mockRejectedValue(new Error('Cache error'));
      mockCacheService.isValid.mockReturnValue(false);
      mockCacheService.set.mockResolvedValue();

      // Should still work by falling back to fetch
      const result = await service.fetch2FAData();
      expect(result).toEqual(mockData);
      expect(global.fetch).toHaveBeenCalled();
    });
  });
});