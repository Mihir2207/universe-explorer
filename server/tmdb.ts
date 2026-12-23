/**
 * Server-side TMDB lookup shared by the Vite dev server, the Vercel function and the Netlify function.
 * The credential never reaches the browser. Only three fixed lookups are possible (plus, for a film or
 * series, its trailer), so this cannot be used as an open proxy to the rest of the TMDB API.
 */
export interface ArtResult { configured: boolean; image?: string | null; backdrop?: string | null; rating?: number | null; tmdbUrl?: string | null; trailer?: string | null; trailerBy?: string | null }
/** Channels that publish the studios' own trailers, best first. Marvel's channel is where marvel.com's trailers come from. */
const channels = [/^marvel( entertainment| studios| uk)?$/i, /^sony pictures/i, /^20th century studios/i, /^disney\s*\+|^disney plus/i, /^netflix$/i];
const rank = (author: string) => { const i = channels.findIndex((c) => c.test(author.trim())); return i < 0 ? channels.length : i; };
async function uploader(key: string): Promise<string> {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${key}`)}`, { signal: AbortSignal.timeout(4000) });
    return r.ok ? (((await r.json()) as { author_name?: string }).author_name ?? '') : '';
  } catch { return ''; }
}
interface Video { key?: string; site?: string; type?: string; official?: boolean; published_at?: string; iso_639_1?: string }

interface Hit { id: number; title?: string; name?: string; poster_path?: string | null; backdrop_path?: string | null; profile_path?: string | null; vote_average?: number; vote_count?: number; popularity?: number }

const kinds = { movie: 'movie', tv: 'tv', person: 'person' } as const;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^marvels?'?s?\s+/, '').replace(/[^a-z0-9]/g, '');

export async function lookup(params: URLSearchParams, token: string | undefined): Promise<{ status: number; body: ArtResult | { error: string } }> {
  if (!token) return { status: 200, body: { configured: false } };
  if (params.has('status')) return { status: 200, body: { configured: true } };

  const kind = params.get('kind') as keyof typeof kinds | null;
  const q = params.get('q')?.trim();
  const year = params.get('year');
  const wantTrailer = params.get('trailer') === '1';
  if (!kind || !(kind in kinds) || !q || q.length > 120 || (year && !/^\d{4}$/.test(year)) || (wantTrailer && kind === 'person')) return { status: 400, body: { error: 'Bad request' } };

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
    let trailer: string | null | undefined, trailerBy: string | null | undefined;
    if (wantTrailer) {
      trailer = null;
      if (hit) {
        const v = new URL(`https://api.themoviedb.org/3/${kinds[kind]}/${hit.id}/videos`);
        v.searchParams.set('language', 'en-US');
        if (!headers.authorization) v.searchParams.set('api_key', token);
        const vr = await fetch(v, { headers, signal: AbortSignal.timeout(8000) });
        if (vr.ok) {
          const { results: videos = [] } = (await vr.json()) as { results?: Video[] };
          // An official YouTube trailer, the most recent one, since films usually end with their main trailer.
          // Trailers first, then teasers; official ones first; newest first, since a film's main trailer usually comes last.
          const list = videos.filter((x) => x.site === 'YouTube' && (x.type === 'Trailer' || x.type === 'Teaser') && /^[\w-]{11}$/.test(x.key ?? ''))
            .sort((a, b) => Number(b.type === 'Trailer') - Number(a.type === 'Trailer') || Number(!!b.official) - Number(!!a.official) || (b.published_at ?? '').localeCompare(a.published_at ?? ''))
            .slice(0, 8);
          // Then prefer whichever comes from the studio's own channel, Marvel's above all.
          const who = await Promise.all(list.map((x) => uploader(x.key!)));
          const best = list.map((x, i) => ({ key: x.key!, by: who[i], i })).filter((x) => x.by)
            .sort((a, b) => rank(a.by) - rank(b.by) || a.i - b.i)[0];
          trailer = best?.key ?? list[0]?.key ?? null;
          trailerBy = best?.by ?? null;
        }
      }
    }
    return {
      status: 200,
      body: {
        configured: true,
        image: img(hit?.poster_path ?? hit?.profile_path, kind === 'person' ? 'h632' : 'w500'),
        backdrop: img(hit?.backdrop_path, 'w1280'),
        rating: hit?.vote_count ? Math.round((hit.vote_average ?? 0) * 10) / 10 : null,
        tmdbUrl: hit ? `https://www.themoviedb.org/${kind}/${hit.id}` : null,
        ...(wantTrailer ? { trailer, trailerBy } : {}),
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
