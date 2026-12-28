import { useCallback, useEffect, useState } from 'react';

function read(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key);
    return stored === null ? fallback : JSON.parse(stored);
  } catch {
    // Storage is blocked or the saved text is damaged: use the starting value.
    return fallback;
  }
}

/**
 * Works like useState, but the value survives a page refresh.
 * The setter returns false if the browser could not save (e.g. storage is full).
 * Pass a constant as initialValue (not a new [] or {} on every render).
 */
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => read(key, initialValue));

  const save = useCallback(
    (next) => {
      const current = read(key, initialValue);
      const resolved = typeof next === 'function' ? next(current) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        return false;
      }
      setValue(resolved);
      return true;
    },
    [key, initialValue],
  );

  // Keep two open tabs in step with each other.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === key || event.key === null) setValue(read(key, initialValue));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key, initialValue]);

  return [value, save];
}
