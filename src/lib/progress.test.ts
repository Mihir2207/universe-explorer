import { expect, it } from 'vitest';
import { createProgressStore, parseProgress, type Progress } from './progress';

it('toggles, saves and reloads', () => {
  let disk: Progress = { watched: [], saved: [] };
  const adapter = { load: () => disk, save: (p: Progress) => { disk = p; } };
  const s = createProgressStore(adapter);
  s.toggleWatched('a'); s.toggleSaved('b'); s.save(['b', 'c']);
  expect(createProgressStore(adapter).get()).toEqual({ watched: ['a'], saved: ['b', 'c'] });
  s.toggleWatched('a');
  expect(disk.watched).toEqual([]);
});
it('ignores corrupt storage', () => {
  expect(parseProgress('{oops')).toEqual({ watched: [], saved: [] });
  expect(parseProgress('{"watched":[1,"a","a"],"saved":"x"}')).toEqual({ watched: ['a'], saved: [] });
});
it('accepts an asynchronous source', async () => {
  const s = createProgressStore({ load: async () => ({ watched: ['x'], saved: [] }), save: () => {} });
  await Promise.resolve();
  expect(s.get().watched).toEqual(['x']);
});
