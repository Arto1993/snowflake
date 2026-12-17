'use client';

import { useCallback, useEffect, useState } from 'react';

/** Loads something once, and again on `reload`. `load` must keep its identity between renders. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ load: () => Promise<T>; data: T } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => current && setState({ load, data }),
      (error) => {
        console.error('Could not load', error);
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => {
    setFailed(false);
    setState(null);
    setAttempt((count) => count + 1);
  }, []);

  return { data: state?.load === load ? state.data : null, failed, reload };
}
