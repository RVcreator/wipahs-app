import { useCallback, useEffect, useRef, useState } from 'react';
import { cachedFeed, loadFeed } from './content.js';

export default function useFeed(name) {
  const [items, setItems] = useState(() => cachedFeed(name) || []);
  const [busy, setBusy] = useState(() => cachedFeed(name) === undefined);
  const [error, setError] = useState(false);
  const mounted = useRef(false);

  const refresh = useCallback(async () => {
    setBusy(true);
    setError(false);
    try {
      const entries = await loadFeed(name);
      if (mounted.current) setItems(entries);
    } catch {
      if (mounted.current) setError(true);
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, [name]);

  useEffect(() => {
    mounted.current = true;
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      mounted.current = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [name, refresh]);

  return { items, busy, error, refresh };
}
