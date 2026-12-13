/**
 * Server-side TMDB lookup shared by the Vite dev server, the Vercel function and the Netlify function.
 * The credential never reaches the browser. Only three fixed lookups are possible, so this cannot be
 * used as an open proxy to the rest of the TMDB API.
 */
export interface ArtResult { configured: boolean; image?: string | null; backdrop?: string | null; rating?: number | null; tmdbUrl?: string | null }

interface Hit { id: number; title?: string; name?: string; poster_path?: string | null; backdrop_path?: string | null; profile_path?: string | null; vote_average?: number; vote_count?: number; popularity?: number }

const kinds = { movie: 'movie', tv: 'tv', person: 'person' } as const;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^marvels?'?s?\s+/, '').replace(/[^a-z0-9]/g, '');

export async function lookup(params: URLSearchParams, token: string | undefined): Promise<{ status: number; body: ArtResult | { error: string } }> {
  if (!token) return { status: 200, body: { configured: false } };
  if (params.has('status')) return { status: 200, body: { configured: true } };

  const kind = params.get('kind') as keyof typeof kinds | null;
  const q = params.get('q')?.trim();
  const year = params.get('year');
  if (!kind || !(kind in kinds) || !q || q.length > 120 || (year && !/^\d{4}$/.test(year))) return { status: 400, body: { error: 'Bad request' } };

  const url = new URL(`https://api.themoviedb.org/3/search/${kinds[kind]}`);
  url.searchParams.set('query', q);
  url.searchParams.set('include_adult', 'false');
  if (year && kind === 'movie') url.searchParams.set('primary_release_year', year);
  if (year && kind === 'tv') url.searchParams.set('first_air_date_year', year);
  // TMDB issues two credentials: a long "read access token" (JWT) and a short v3 key. Accept either.
  const headers: Record<string, string> = { accept: 'application/json' };
  if (token.startsWith('ey')) headers.authorization = `Bearer ${token}`;
  else url.searchParams.set('api_key', token);

  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { status: 502, body: { error: `TMDB responded ${res.status}` } };
    const { results = [] } = (await res.json()) as { results?: Hit[] };
    // Only accept an exact name match. A missing picture is better than a wrong one.
    const hit = results.find((r) => fold(r.title ?? r.name ?? '') === fold(q));
    const img = (path: string | null | undefined, size: string) => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);
    return {
      status: 200,
      body: {
        configured: true,
        image: img(hit?.poster_path ?? hit?.profile_path, kind === 'person' ? 'h632' : 'w500'),
        backdrop: img(hit?.backdrop_path, 'w1280'),
        rating: hit?.vote_count ? Math.round((hit.vote_average ?? 0) * 10) / 10 : null,
        tmdbUrl: hit ? `https://www.themoviedb.org/${kind}/${hit.id}` : null,
      },
    };
  } catch {
    return { status: 502, body: { error: 'TMDB unreachable' } };
  }
}

export async function handle(request: Request, token: string | undefined): Promise<Response> {
  const { status, body } = await lookup(new URL(request.url, 'http://local').searchParams, token);
  const cache = status === 200 && 'configured' in body && body.configured ? 'public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400' : 'no-store';
  return Response.json(body, { status, headers: { 'cache-control': cache } });
}
