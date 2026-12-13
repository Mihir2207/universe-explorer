import { expect, it } from 'vitest';
import { limited } from './art';

it('never runs more than six lookups at once, and finishes them all even if some fail', async () => {
  let live = 0, peak = 0, done = 0;
  const job = (i: number) => async () => { peak = Math.max(peak, ++live); await new Promise((r) => setTimeout(r, 2)); live--; done++; if (i % 5 === 0) throw new Error('x'); };
  await Promise.allSettled(Array.from({ length: 50 }, (_, i) => limited(job(i))));
  expect([peak, done]).toEqual([6, 50]);
  peak = 0;
  await Promise.allSettled(Array.from({ length: 20 }, (_, i) => limited(job(i))));
  expect(peak).toBe(6);
});
