import { BackgroundService, getDomain } from '../services/backgroundService';
import { TwoFAService, TwoFAServiceImpl } from '../services/twoFAService';

describe('BackgroundService', () => {
  let mockAction: any;
  let mockTabs: any;
  let service: BackgroundService;
  let twoFaSevice: TwoFAService;

  beforeEach(() => {
    mockAction = { setIcon: jest.fn() };
    mockTabs = {
      onActivated: { addListener: jest.fn() },
      onUpdated: { addListener: jest.fn() },
      get: jest.fn(),
    };
    // Mock the TwoFAService if needed
    const mockFetch2FAData = jest.fn().mockResolvedValue({
      'example.com': { methods: ['sms'] },
      'nomethods.com': { methods: [] },
      'fail.comn': jest.fn().mockRejectedValue(new Error('fail')) as any
    });
    twoFaSevice = {
      fetch2FAData: mockFetch2FAData,
      clearCache: jest.fn().mockResolvedValue(undefined),
      isCacheValid: jest.fn().mockResolvedValue(false),
    } as unknown as TwoFAService;
    service = new BackgroundService(mockAction, mockTabs, twoFaSevice);
  });

  it('getDomain should extract domain', () => {
    expect(getDomain('https://www.example.com')).toBe('example.com');
    expect(getDomain('https://foo.bar.com')).toBe('foo.bar.com');
    expect(getDomain('not a url')).toBeNull();
  });

  it('should set green icon if 2FA is supported', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({
        'example.com': { methods: ['sms'] }
      })
    }) as any;
    await service.check2FAAndSetIcon(1, 'https://example.com');
    expect(mockAction.setIcon).toHaveBeenCalledWith({ path: '../icons/icon-green-100.png', tabId: 1 });
  });

  it('should set red icon if 2FA is not supported', async () => {
    await service.check2FAAndSetIcon(2, 'https://nomethods.com');
    expect(mockAction.setIcon).toHaveBeenCalledWith({ path: '../icons/icon-red-100.png', tabId: 2 });
  });

  it('should set gray icon if no info', async () => {
    await service.check2FAAndSetIcon(3, 'https://notfound.com');
    expect(mockAction.setIcon).toHaveBeenCalledWith({ path: '../icons/icon-gray-100.png', tabId: 3 });
  });

  it('should set gray icon on fetch error', async () => {
    await service.check2FAAndSetIcon(4, 'https://fail.com');
    expect(mockAction.setIcon).toHaveBeenCalledWith({ path: '../icons/icon-gray-100.png', tabId: 4 });
  });
});
