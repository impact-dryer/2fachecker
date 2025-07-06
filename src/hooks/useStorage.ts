import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for managing Chrome storage operations
 * @param key - The storage key to use
 * @param defaultValue - Default value if no stored value exists
 * @returns [value, setValue, loading, error]
 */
export function useStorage<T>(
  key: string,
  defaultValue: T
): [T, (value: T) => void, boolean, string | null] {
  const [storedValue, setStoredValue] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFromStorage = () => {
    try {
      setLoading(true);
      setError(null);
      const storedItem = localStorage.getItem(key);
      if (storedItem !== null) {
        setStoredValue(JSON.parse(storedItem));
      } else {
        setStoredValue(defaultValue);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load from storage');
      setStoredValue(defaultValue);
    } finally {
      setLoading(false);
    }
  };
  // Load value from storage on mount
  useEffect(() => {
    loadFromStorage()
  }, []);

  // Save value to storage
  const setValue = useCallback((value: T) => {
    try {
      setError(null);
      localStorage.setItem(key, JSON.stringify(value));
      setStoredValue(value);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save to storage');
    }
  }, [key]);

  return [storedValue, setValue, loading, error];
}

/**
 * Hook specifically for managing 2FA setup status for a domain
 * @param domain - The domain to store setup status for
 * @returns [setupMethods, updateMethodSetup, loading, error]
 */
export function use2FASetupStatus(domain: string | undefined): [
  Record<string, boolean>,
  (method: string, isSetup: boolean) => void,
  boolean,
  string | null
] {
  const storageKey = domain ? `2fa-setup-${domain}` : '';
  const [setupMethods, setSetupMethods, loading, error] = useStorage<Record<string, boolean>>(
    storageKey,
    {}
  );

  const updateMethodSetup = useCallback((method: string, isSetup: boolean) => {
    if (!domain) return;

    const newSetupMethods = { ...setupMethods, [method]: isSetup };
    setSetupMethods(newSetupMethods);
  }, [domain, setupMethods, setSetupMethods]);

  // Don't load/save if no domain is provided
  const shouldLoad = Boolean(domain);

  return [
    shouldLoad ? setupMethods : {},
    updateMethodSetup,
    shouldLoad ? loading : false,
    shouldLoad ? error : null
  ];
}
