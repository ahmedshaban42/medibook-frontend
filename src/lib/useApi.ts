'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { isSessionError } from './api';

/**
 * Small fetch hook with loading / error / retry state.
 * `fetcher` must be stable (wrap it in useCallback) or memoized by `key`.
 */
export function useApi<T>(fetcher: () => Promise<T>, deps: unknown[] = [], options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [nonce, setNonce] = useState(0);
  const mounted = useRef(true);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetcherRef
      .current()
      .then((result) => {
        if (!cancelled && mounted.current) setData(result);
      })
      .catch((err) => {
        if (cancelled || !mounted.current) return;
        setError(err);
        if (isSessionError(err)) {
          window.dispatchEvent(new Event('medibook:session-expired'));
        }
      })
      .finally(() => {
        if (!cancelled && mounted.current) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, enabled]);

  const reload = useCallback(() => setNonce((value) => value + 1), []);

  return { data, error, loading, reload, setData };
}
