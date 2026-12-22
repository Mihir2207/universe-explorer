import { useCallback, useEffect, useLayoutEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useTitle(title: string) {
  useEffect(() => { document.title = `${title} | MCU Universe Explorer`; }, [title]);
}

/** Recolors the whole page, header and footer included, until the component unmounts. Colors are in index.css. */
export function useTheme(theme: 'battleworld') {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => { delete document.documentElement.dataset.theme; };
  }, [theme]);
}

/** Filters live in the URL, so a filtered view can be shared and survives the back button. */
export function useFilters<K extends string>(defaults: Record<K, string>) {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(Object.entries<string>(defaults).map(([k, d]) => [k, params.get(k) ?? d])) as Record<K, string>;
  const set = useCallback((patch: Partial<Record<K, string>>) => setParams(() => {
    // Read the address itself: the router's copy is from the last render, so quick changes would undo each other.
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch) as [K, string][]) if (v === defaults[k]) next.delete(k); else next.set(k, v);
    return next;
  }, { replace: true, preventScrollReset: true }), [setParams]); // eslint-disable-line
  const reset = useCallback(() => setParams({}, { replace: true }), [setParams]);
  return { values, set, reset, dirty: Object.entries<string>(defaults).some(([k, d]) => values[k as K] !== d) };
}
