import { BackgroundService, getDomain } from '../services/backgroundService';
import { find2faDomain } from '../find2faDomain';

describe('BackgroundService', () => {
  let mockAction: any;
  let mockTabs: any;
  let service: BackgroundService;

  beforeEach(() => {
    mockAction = { setIcon: jest.fn() };
    mockTabs = {
      onActivated: { addListener: jest.fn() },
      onUpdated: { addListener: jest.fn() },
      get: jest.fn(),
    };
    service = new BackgroundService(mockAction, mockTabs);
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
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({
        'example.com': { methods: [] }
      })
    }) as any;
    await service.check2FAAndSetIcon(2, 'https://example.com');
    expect(mockAction.setIcon).toHaveBeenCalledWith({ path: '../icons/icon-red-100.png', tabId: 2 });
  });

  it('should set gray icon if no info', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({})
    }) as any;
    await service.check2FAAndSetIcon(3, 'https://notfound.com');
    expect(mockAction.setIcon).toHaveBeenCalledWith({ path: '../icons/icon-gray-100.png', tabId: 3 });
  });

  it('should set gray icon on fetch error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('fail')) as any;
    await service.check2FAAndSetIcon(4, 'https://example.com');
    expect(mockAction.setIcon).toHaveBeenCalledWith({ path: '../icons/icon-gray-100.png', tabId: 4 });
  });
});
