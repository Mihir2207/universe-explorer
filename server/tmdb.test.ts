import { afterEach, expect, it, vi } from 'vitest';
import { lookup } from './tmdb';

const q = (s: string) => new URLSearchParams(s);
const mock = (results: unknown[]) => vi.stubGlobal('fetch', vi.fn(async () => Response.json({ results })));
afterEach(() => vi.unstubAllGlobals());

it('reports when no key is set, without calling TMDB', async () => {
  mock([]);
  expect((await lookup(q('kind=movie&q=Thor'), undefined)).body).toEqual({ configured: false });
  expect(fetch).not.toHaveBeenCalled();
});
it('rejects anything outside the three lookups', async () => {
  for (const s of ['kind=account&q=x', 'kind=movie', 'kind=movie&q=x&year=20x8']) expect((await lookup(q(s), 'k')).status).toBe(400);
});
it('refuses near matches so a wrong poster is never shown', async () => {
  mock([{ id: 1, title: 'Thor: God of Thunder', poster_path: '/wrong.jpg' }]);
  expect((await lookup(q('kind=movie&q=Thor&year=2011'), 'k')).body).toMatchObject({ configured: true, image: null });
});
it('matches across the studio prefix and punctuation', async () => {
  mock([{ id: 2, name: "Marvel's Daredevil", poster_path: '/d.jpg', vote_average: 8.16, vote_count: 10 }]);
  expect((await lookup(q("kind=tv&q=Daredevil&year=2015"), 'k')).body).toMatchObject({ image: 'https://image.tmdb.org/t/p/w500/d.jpg', rating: 8.2 });
});
it('sends read tokens as a header and v3 keys as a parameter', async () => {
  mock([]);
  await lookup(q('kind=movie&q=Thor'), 'eyABC');
  await lookup(q('kind=movie&q=Thor'), 'shortkey');
  const calls = vi.mocked(fetch).mock.calls;
  expect((calls[0][1]!.headers as Record<string, string>).authorization).toBe('Bearer eyABC');
  expect(String(calls[0][0])).not.toContain('eyABC');
  expect(String(calls[1][0])).toContain('api_key=shortkey');
});
it('survives TMDB being down', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  expect((await lookup(q('kind=movie&q=Thor'), 'k')).status).toBe(502);
});
