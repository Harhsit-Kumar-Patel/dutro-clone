import { useEffect, useState } from 'react';

/** useState that is saved in localStorage under `dutro:<key>`, so it survives reloads. */
export function usePersisted<T>(key: string, initial: T) {
  const k = `dutro:${key}`;
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(k);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(k, JSON.stringify(v));
  }, [k, v]);
  return [v, setV] as const;
}
