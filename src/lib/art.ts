import { useEffect, useState } from 'react';
import type { ArtResult } from '../../server/tmdb';

type Art = Pick<ArtResult, 'image' | 'backdrop' | 'rating' | 'tmdbUrl'>;
const cache = new Map<string, Promise<Art | null>>();
let status: Promise<boolean> | undefined;

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url);
    // A static host without the function answers with index.html, which is not JSON.
    if (!r.ok || !r.headers.get('content-type')?.includes('json')) return null;
    return (await r.json()) as T;
  } catch { return null; }
}
/** Asked once per visit, so a site without a key makes one request, not hundreds. */
export const artConfigured = () => (status ??= import.meta.env.VITE_STATIC_HOST ? Promise.resolve(false) : getJson<ArtResult>('/api/tmdb?status=1').then((r) => !!r?.configured));

export interface ArtQuery { kind: 'movie' | 'tv' | 'person'; q: string; year?: number }

export function useArt(query: ArtQuery | null): Art | null {
  const key = query ? `kind=${query.kind}&q=${encodeURIComponent(query.q)}${query.year ? `&year=${query.year}` : ''}` : '';
  const [art, setArt] = useState<{ key: string; value: Art | null }>({ key: '', value: null });
  useEffect(() => {
    if (!key) return;
    let live = true;
    void artConfigured().then((ok) => {
      if (!ok) return null;
      if (!cache.has(key)) cache.set(key, getJson<Art>(`/api/tmdb?${key}`));
      return cache.get(key)!;
    }).then((value) => { if (live) setArt({ key, value }); });
    return () => { live = false; };
  }, [key]);
  return art.key === key ? art.value : null;
}
