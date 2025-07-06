import { renderHook, act } from '@testing-library/react';
import { useStorage, use2FASetupStatus } from '../hooks/useStorage';

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
  writable: true,
});

describe('useStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should load initial value from storage', async () => {
    const testKey = 'test-key';
    const testValue = { foo: 'bar' };

    mockLocalStorage.getItem.mockReturnValue(JSON.stringify(testValue));

    const { result } = renderHook(() => useStorage(testKey, {}));

    // Wait for the sync operation to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current[0]).toEqual(testValue); // stored value
    expect(result.current[2]).toBe(false); // loading
    expect(mockLocalStorage.getItem).toHaveBeenCalledWith(testKey);
  });

  it('should use default value when no stored value exists', async () => {
    const testKey = 'test-key-2';
    const defaultValue = { default: true };

    mockLocalStorage.getItem.mockReturnValue(null);

    const { result } = renderHook(() => useStorage(testKey, defaultValue));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current[0]).toEqual(defaultValue);
    expect(result.current[2]).toBe(false); // loading
  });

  it('should save value to storage', async () => {
    const testKey = 'test-key-3';
    const newValue = { updated: true };

    mockLocalStorage.getItem.mockReturnValue(null);

    const { result } = renderHook(() => useStorage(testKey, {}));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    act(() => {
      result.current[1](newValue); // setValue
    });

    expect(result.current[0]).toEqual(newValue);
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(testKey, JSON.stringify(newValue));
  });

  it('should handle storage errors gracefully', async () => {
    const testKey = 'test-key-4';
    const error = new Error('Storage failed');

    mockLocalStorage.getItem.mockImplementation(() => {
      throw error;
    });

    const { result } = renderHook(() => useStorage(testKey, {}));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current[3]).toBe('Storage failed'); // error
    expect(result.current[2]).toBe(false); // loading
  });
});

describe('use2FASetupStatus', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create correct storage key for domain', async () => {
    const domain = 'example.com';
    const expectedKey = `2fa-setup-${domain}`;

    mockLocalStorage.getItem.mockReturnValue(null);

    renderHook(() => use2FASetupStatus(domain));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(mockLocalStorage.getItem).toHaveBeenCalledWith(expectedKey);
  });

  it('should update method setup status', async () => {
    const domain = 'example.com';
    const method = 'totp';
    const setupStatus = { sms: true };

    mockLocalStorage.getItem.mockReturnValue(JSON.stringify(setupStatus));

    const { result } = renderHook(() => use2FASetupStatus(domain));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    act(() => {
      result.current[1](method, true); // updateMethodSetup
    });

    expect(result.current[0]).toEqual({ sms: true, totp: true });
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      `2fa-setup-${domain}`,
      JSON.stringify({ sms: true, totp: true })
    );
  });

  it('should not update storage when domain is undefined', async () => {
    const { result } = renderHook(() => use2FASetupStatus(undefined));

    act(() => {
      result.current[1]('totp', true); // updateMethodSetup
    });

    expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
  });
});
