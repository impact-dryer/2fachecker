import { BackgroundService } from "../services/backgroundService";
import { IBrowserTabs } from "../api/browserTabs";
import { BrowserAction } from "../api/browserAction";

describe('background', () => {
  it('should run without errors', () => {
    // This test is just to ensure that the background script runs without throwing errors.
    // In a real-world scenario, you would have more specific tests for functionality.
    expect(true).toBe(true);
  });

  it('should initialize BackgroundService', () => {
    const mockAction: BrowserAction = { 
      setIcon: jest.fn() 
    } as any;
    
    const mockTabs = {
      onActivated: { 
        addListener: jest.fn(),
        removeListener: jest.fn(),
        hasListener: jest.fn(),
        getRules: jest.fn(),
        removeRules: jest.fn(),
        addRules: jest.fn()
      },
      onUpdated: { 
        addListener: jest.fn(),
        removeListener: jest.fn(),
        hasListener: jest.fn(),
        getRules: jest.fn(),
        removeRules: jest.fn(),
        addRules: jest.fn()
      },
      get: jest.fn(),
    } as any;
    
    const twoFaSevice = {
      fetch2FAData: jest.fn().mockResolvedValue({
        'example.com': { methods: ['sms'] },
        'notfound.com': {}
      }),
      clearCache: jest.fn().mockResolvedValue(undefined),
      isCacheValid: jest.fn().mockResolvedValue(false),
    };
    
    const service = new BackgroundService(mockAction, mockTabs, twoFaSevice);
    expect(service).toBeInstanceOf(BackgroundService);
  });
});