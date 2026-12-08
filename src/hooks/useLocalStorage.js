import { useCallback, useEffect, useState } from 'react';

/**
 * Safely reads, writes, and sanitizes state persisted in browser localStorage.
 */
export function useLocalStorage(key, initialValue, sanitize) {
  const readValue = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        return typeof initialValue === 'function' ? initialValue() : initialValue;
      }
      const parsed = JSON.parse(raw);
      return sanitize ? sanitize(parsed) : parsed;
    } catch {
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
  }, [key, initialValue, sanitize]);

  const [storedValue, setStoredValue] = useState(readValue);

  const setValue = useCallback(
    (valueOrUpdater) => {
      setStoredValue((prev) => {
        const nextValue =
          typeof valueOrUpdater === 'function' ? valueOrUpdater(prev) : valueOrUpdater;
        const cleanValue = sanitize ? sanitize(nextValue) : nextValue;
        try {
          window.localStorage.setItem(key, JSON.stringify(cleanValue));
        } catch {
          // Ignore storage quota or private-mode errors gracefully
        }
        return cleanValue;
      });
    },
    [key, sanitize]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage write errors
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}
