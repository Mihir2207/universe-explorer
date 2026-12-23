import { useEffect, useState } from 'react';
import type { ArtResult } from '../../server/tmdb';

type Art = Pick<ArtResult, 'image' | 'backdrop' | 'rating' | 'tmdbUrl' | 'trailer' | 'trailerBy'>;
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
const LIMIT = 6;
let running = 0;
const waiting: (() => void)[] = [];
/** Runs a few lookups at a time. A fast scroll through a long page would otherwise send a burst that delays the next page. */
export async function limited<T>(job: () => Promise<T>): Promise<T> {
  if (running >= LIMIT) await new Promise<void>((go) => waiting.push(go)); // the finished job hands over its place
  else running++;
  try { return await job(); } finally { const next = waiting.shift(); if (next) next(); else running--; }
}
/** Asked once per visit, so a site without a key makes one request, not hundreds. */
export const artConfigured = () => (status ??= import.meta.env.VITE_STATIC_HOST ? Promise.resolve(false) : getJson<ArtResult>('/api/tmdb?status=1').then((r) => !!r?.configured));

export interface ArtQuery { kind: 'movie' | 'tv' | 'person'; q: string; year?: number; trailer?: boolean }

export function useArt(query: ArtQuery | null): Art | null {
  const key = query ? `kind=${query.kind}&q=${encodeURIComponent(query.q)}${query.year ? `&year=${query.year}` : ''}${query.trailer ? '&trailer=1' : ''}` : '';
  const [art, setArt] = useState<{ key: string; value: Art | null }>({ key: '', value: null });
  useEffect(() => {
    if (!key) return;
    let live = true;
    void artConfigured().then((ok) => {
      if (!ok) return null;
      if (!cache.has(key)) cache.set(key, limited(() => getJson<Art>(`/api/tmdb?${key}`)));
      return cache.get(key)!;
    }).then((value) => { if (live) setArt({ key, value }); });
    return () => { live = false; };
  }, [key]);
  return art.key === key ? art.value : null;
}
