"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Dep = string | number | boolean | null | undefined;

interface AsyncState<T> {
  data: T | undefined;
  error: Error | undefined;
  loading: boolean;
  /** Re-run the loader (e.g. after a mutation). */
  reload: () => void;
}

/**
 * Load data from a service with loading/error state.
 *
 *   const { data, loading, error, reload } = useAsync(() => services.doctors.search({ query }), [query]);
 *
 * `deps` must be primitive values (strings, numbers, booleans). The loader
 * re-runs whenever one of them changes or `reload()` is called.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: Dep[]): AsyncState<T> {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T; error?: Error }>();
  const key = JSON.stringify([...deps, tick]);

  // Always call the latest loader without making it a dependency.
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let cancelled = false;
    loaderRef.current().then(
      (data) => !cancelled && setResult({ key, data }),
      (error: Error) => !cancelled && setResult({ key, error }),
    );
    return () => {
      cancelled = true;
    };
  }, [key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const loading = result?.key !== key;

  return { data: result?.data, error: loading ? undefined : result?.error, loading, reload };
}
