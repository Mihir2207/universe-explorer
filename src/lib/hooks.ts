import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useTitle(title: string) {
  useEffect(() => { document.title = `${title} | MCU Universe Explorer`; }, [title]);
}

/** Filters live in the URL, so a filtered view can be shared and survives the back button. */
export function useFilters<K extends string>(defaults: Record<K, string>) {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(Object.entries<string>(defaults).map(([k, d]) => [k, params.get(k) ?? d])) as Record<K, string>;
  const set = useCallback((patch: Partial<Record<K, string>>) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    for (const [k, v] of Object.entries(patch) as [K, string][]) if (v === defaults[k]) next.delete(k); else next.set(k, v);
    return next;
  }, { replace: true, preventScrollReset: true }), [setParams]); // eslint-disable-line
  const reset = useCallback(() => setParams({}, { replace: true }), [setParams]);
  return { values, set, reset, dirty: Object.entries<string>(defaults).some(([k, d]) => values[k as K] !== d) };
}
